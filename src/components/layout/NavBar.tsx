"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { NavDesktopLinks } from "@/components/layout/NavDesktopLinks";
import { NavDesktopActions } from "@/components/layout/NavDesktopActions";
import { NavMobileMenu } from "@/components/layout/NavMobileMenu";
import type { NavContext } from "@/components/layout/navTypes";

export function NavBar() {
  const { data, update } = useSession();
  const role = data?.user?.role;
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [vendorMenuOpen, setVendorMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollPosRef = useRef(0);

  useEffect(() => {
    if (menuOpen) {
      scrollPosRef.current = window.scrollY;
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollPosRef.current}px`;
      document.body.style.width = "100%";
    } else {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      window.scrollTo(0, scrollPosRef.current);
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (vendorMenuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setVendorMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [vendorMenuOpen]);

  const handleMobileNav = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const href = e.currentTarget.getAttribute("href");
    if (!href) return;
    setMenuOpen(false);
    setTimeout(() => router.push(href), 0);
  };

  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      if (headerRef.current) {
        headerRef.current.style.transform = "translateZ(0)";
        requestAnimationFrame(() => {
          if (headerRef.current) headerRef.current.style.transform = "";
        });
      }
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  const isActive = (path: string) => pathname === path;
  const isVendor = role === "VENDOR";
  const isDelivery = role === "DELIVERY";
  const isAdmin = role === "ADMIN";

  const additionalRoles = data?.user?.additionalRoles?.split(",").filter(Boolean) || [];

  async function switchRole(newRole: string) {
    const res = await fetch("/api/auth/switch-role", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });
    if (res.ok) {
      await update();
      if (newRole === "DELIVERY") window.location.assign("/delivery");
      else if (newRole === "CUSTOMER") window.location.assign("/");
      else if (newRole === "VENDOR") window.location.assign("/vendor");
      else if (newRole === "ADMIN") window.location.assign("/admin");
    }
  }

  const navigateTo = (href: string) => {
    setVendorMenuOpen(false);
    router.push(href);
  };

  const nav: NavContext = {
    data,
    role,
    pathname,
    isActive,
    isVendor,
    isDelivery,
    isAdmin,
    additionalRoles,
    menuOpen,
    setMenuOpen,
    vendorMenuOpen,
    setVendorMenuOpen,
    menuRef,
    navigateTo,
    handleMobileNav,
    switchRole,
  };
  return (
    <header ref={headerRef} className="fixed top-0 left-0 right-0 z-[100] border-b border-[var(--border)] bg-white/95 backdrop-blur-md [padding-top:env(safe-area-inset-top,0px)]">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image
              src="/logo.png"
              alt="Mercadito Ocoyoacac"
              width={48}
              height={48}
              className="rounded-lg"
              priority
            />
            <div className="hidden whitespace-nowrap sm:block md:hidden lg:block">
              <span className="font-semibold tracking-tight">Mercadito</span>
              <span className="ml-1 text-sm text-[color:var(--muted)]">Ocoyoacac</span>
            </div>
          </Link>

          <NavDesktopLinks {...nav} />

          <NavDesktopActions {...nav} />

          <button
            type="button"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            className="md:hidden rounded-lg p-2 text-[color:var(--muted)] hover:bg-[var(--surface)]"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {menuOpen && <NavMobileMenu {...nav} />}
        </div>
      </header>
  );
}
