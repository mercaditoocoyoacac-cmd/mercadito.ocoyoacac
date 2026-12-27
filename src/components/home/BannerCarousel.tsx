"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BANNER_ENERO, shuffleBannerItems, type BannerItem, type BannerKind } from "@/lib/banner-enero";
import { formatMoney } from "@/lib/format";
import { shimmerBlur } from "@/lib/images";

const ADVANCE_MS = 5000;

const BADGE_CLASS: Record<BannerKind, string> = {
  popular: "bg-[var(--accent)] text-[var(--on-accent)]",
  discover: "border border-[var(--border)] bg-[var(--card-bg)] text-[var(--accent-strong)]",
  priority: "bg-[var(--navy)] text-white",
};

function nearestSlide(list: HTMLUListElement, slides: HTMLElement[]) {
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  slides.forEach((slide, index) => {
    const distance = Math.abs(slide.offsetLeft - list.scrollLeft);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

export function BannerCarousel({
  items,
  variant = "home",
}: {
  items: BannerItem[];
  variant?: "home" | "compact";
}) {
  const compact = variant === "compact";
  const listRef = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(true);
  const [holding, setHolding] = useState(false);
  const [order, setOrder] = useState(items);
  const canAutoplay = playing && !holding && items.length > 1;

  useEffect(() => {
    if (!canAutoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const list = listRef.current;
      if (!list) return;
      const slides = Array.from(list.children) as HTMLElement[];
      const current = nearestSlide(list, slides);
      if (current + 1 >= slides.length) {
        setOrder(shuffleBannerItems(items));
        return;
      }
      slides[current + 1].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }, ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [canAutoplay, items]);

  useEffect(() => {
    listRef.current?.scrollTo({ left: 0 });
  }, [order]);

  return (
    <section aria-labelledby="banner-enero-titulo" className={compact ? "py-2" : "py-10 lg:py-14"}>
      <div className={`mx-auto flex max-w-6xl items-end justify-between gap-4 ${compact ? "" : "px-4"}`}>
        <div>
          <h2 id="banner-enero-titulo" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {BANNER_ENERO.title}
          </h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Lo que más se pide y tiendas nuevas en la portada
          </p>
        </div>
        {items.length > 1 ? (
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pausar carrusel" : "Reanudar carrusel"}
            className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-medium transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {playing ? "Pausar" : "Reanudar"}
          </button>
        ) : null}
      </div>

      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label={BANNER_ENERO.title}
        className="mt-5"
        onPointerEnter={() => setHolding(true)}
        onPointerLeave={() => setHolding(false)}
        onFocus={() => setHolding(true)}
        onBlur={() => setHolding(false)}
      >
        <ul
          ref={listRef}
          className={`relative mx-auto flex max-w-6xl snap-x snap-mandatory list-none gap-3 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${compact ? "" : "pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] scroll-pl-[max(1rem,env(safe-area-inset-left))]"}`}
        >
          {order.map((item, index) => (
            <li
              key={item.id}
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${items.length}`}
              className="w-40 shrink-0 snap-start sm:w-48"
            >
              <Link
                href={item.href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] shadow-sm transition-colors hover:border-[var(--accent)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <div className="relative aspect-square overflow-hidden bg-[var(--accent-soft)]">
                  <Image
                    src={item.imageUrl}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 160px, 192px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    placeholder="blur"
                    blurDataURL={shimmerBlur}
                  />
                  <span
                    className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm ${BADGE_CLASS[item.kind]}`}
                  >
                    {item.badge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-0.5 p-3">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</h3>
                  <p className="truncate text-xs text-[color:var(--muted)]">{item.storeName}</p>
                  <p className="mt-auto pt-1 text-sm font-bold text-[var(--accent-strong)]">
                    {item.hasVariants ? "Desde " : ""}
                    {formatMoney(item.priceCents, item.currency)}
                    {item.perKg ? "/kg" : ""}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
