"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useCallback } from "react";
import { CartItemsSection } from "@/components/cart/CartItemsSection";
import { CartSummarySection } from "@/components/cart/CartSummarySection";
import { CartDeliverySection } from "@/components/cart/CartDeliverySection";
import { CartPaymentSection } from "@/components/cart/CartPaymentSection";
import type { CartViewProps, CartItem, Address, StorePromotion } from "@/components/cart/cartTypes";
import { toast } from "sonner";

import { Button, Card, CardContent, SkeletonCard, EmptyState, Stepper, formatMoney, Toaster } from "@/components/ui/design-system";
import { calcDeliveryFeeCents, haversineDistance, type DeliveryFeeConfig } from "@/lib/geo";


const initialAddresses: Address[] = [];

export default function CarritoPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[] | null>(null);
  const [storePromotions, setStorePromotions] = useState<StorePromotion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  
  // Addresses
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  
  // Payment methods
  const [, setSelectedPaymentId] = useState<string | null>(null);

  const store = items?.[0]?.product.store;
  const storeLat = store?.latitude;
  const storeLng = store?.longitude;
  const hasOnlinePayment = store?.hasOnlinePayment ?? store?.acceptsMercadoPago ?? false;
  const hasTransferencia = store?.hasTransferencia ?? false;
  const currency = items?.[0]?.product.currency ?? "MXN";
  const isPremium = store?.isPremium ?? false;

  const [fulfillmentType, setFulfillmentType] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "ONLINE" | "TRANSFERENCIA">("CASH");
  const [paymentEvidenceUrl, setPaymentEvidenceUrl] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [evidenceUploading, setEvidenceUploading] = useState(false);
  const [evidenceError, setEvidenceError] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerLat, setCustomerLat] = useState<number | null>(null);
  const [customerLng, setCustomerLng] = useState<number | null>(null);
  const [routeKm, setRouteKm] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [updatingQty, setUpdatingQty] = useState<Record<string, boolean>>({});
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discountCents: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponStatus, setCouponStatus] = useState<"" | "active" | "inactive">("");
  const [deliverySettings, setDeliverySettings] = useState<DeliveryFeeConfig | null>(null);
  const [modifyingOrder, setModifyingOrder] = useState<{ id: string; shortId: string; storeName: string } | null>(null);
  const [modifyWarning, setModifyWarning] = useState("");
  const [activeOrder, setActiveOrder] = useState<{ id: string; storeName: string } | null>(null);

  const getBaseUnitPrice = useCallback((item: CartItem): number => {
    const basePrice = item.variant?.priceCents ?? item.product.priceCents;
    for (const promo of storePromotions) {
      const pp = promo.products.find((p) => p.product.id === item.product.id);
      if (!pp) continue;
      if (promo.requiresCoupon && !appliedCoupon) continue;
      if (pp.promoPriceCents != null) return pp.promoPriceCents;
      if (promo.discountPercentage && promo.discountPercentage > 0) {
        return Math.round(basePrice * (1 - promo.discountPercentage / 100));
      }
    }
    if (item.product.isPromotion && item.product.promotionPriceCents != null) {
      if (!item.product.promotionEndDate || new Date(item.product.promotionEndDate) >= new Date()) {
        return item.product.promotionPriceCents;
      }
    }
    return basePrice;
  }, [storePromotions, appliedCoupon]);

  const getEffectivePrice = useCallback(
    (item: CartItem): number => getBaseUnitPrice(item) + item.comboExtraCents,
    [getBaseUnitPrice],
  );

  const subtotal = useMemo(
    () =>
      (items ?? []).reduce((sum, item) => {
        const price = getEffectivePrice(item);
        if (item.product.sellByWeight && item.weightGrams) {
          return sum + Math.round((item.weightGrams / 1000) * price) * item.quantity;
        }
        return sum + item.quantity * price;
      }, 0),
    [items, getEffectivePrice],
  );

  const deliveryFee = useMemo(() => {
    if (fulfillmentType !== "DELIVERY") return 0;
    const storeItem = items?.[0];
    const storeLat = storeItem?.product.store.latitude;
    const storeLng = storeItem?.product.store.longitude;
    if (storeLat && storeLng && customerLat && customerLng) {
      const dist = routeKm ?? haversineDistance(storeLat, storeLng, customerLat, customerLng);
      return calcDeliveryFeeCents(dist, deliverySettings ?? undefined);
    }
    return deliverySettings?.fallbackFeeCents ?? 2500;
  }, [fulfillmentType, items, customerLat, customerLng, deliverySettings, routeKm]);
  
  const couponDiscount = appliedCoupon?.discountCents ?? 0;
  const total = subtotal + deliveryFee - couponDiscount;

  const steps = [
    { label: "Carrito", href: undefined },
    { label: "Entrega", href: undefined },
    { label: "Pago", href: undefined },
  ];

  async function refresh() {
    setLoading(true);
    setError(null);

    try {
      const [cartRes, profileRes, settingsRes] = await Promise.all([
        fetch("/api/cart/items"),
        fetch("/api/profile").catch(() => null),
        fetch("/api/delivery-settings").catch(() => null),
      ]);

      if (cartRes.status === 401) {
        router.push("/login?callbackUrl=/carrito");
        return;
      }

      const activeRes = await fetch("/api/order/active").catch(() => null);
      if (activeRes?.ok) {
        const activeData = await activeRes.json().catch(() => null);
        if (activeData?.ok) setActiveOrder(activeData.activeOrder || null);
      }

      const cartData = await cartRes.json().catch(() => null);
      if (!cartRes.ok || !cartData?.ok) {
        setError("No se pudo cargar tu carrito.");
        setLoading(false);
        return;
      }

      setItems(cartData.items);

      const storeId = cartData.items?.[0]?.product?.store?.id;
      if (storeId) {
        const promoRes = await fetch(`/api/promotions/store?storeId=${storeId}`);
        const promoData = await promoRes.json().catch(() => null);
        if (promoData?.ok) setStorePromotions(promoData.promotions || []);
      }

      if (profileRes?.ok) {
        const profileData = await profileRes.json();
        if (profileData.ok && profileData.user) {
          setCustomerName(profileData.user.name || "");
          setCustomerPhone(profileData.user.phone || "");
          const addr = [profileData.user.address, profileData.user.city, profileData.user.state, profileData.user.zipCode].filter(Boolean).join(", ");
          setCustomerAddress(addr);
          setCustomerLat(profileData.user.latitude);
          setCustomerLng(profileData.user.longitude);
          
          // Load saved addresses
          if (profileData.user.addresses) {
            setAddresses(profileData.user.addresses);
            const defaultAddr = profileData.user.addresses.find((a: Address) => a.isDefault);
            if (defaultAddr) setSelectedAddressId(defaultAddr.id);
          }
        }
      }

      if (settingsRes?.ok) {
        const settingsData = await settingsRes.json();
        if (settingsData.ok && settingsData.settings) {
          const s = settingsData.settings;
          setDeliverySettings({
            baseFeeCents: s.baseFeeCents,
            extraFeePerSegmentCents: s.extraFeePerSegmentCents,
            baseDistanceKm: s.baseDistanceKm,
            segmentKm: s.segmentKm,
            fallbackFeeCents: s.fallbackFeeCents,
          });
        }
      }
    } catch (e) {
      setError("Error al cargar el carrito.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modifyId = params.get("modify");
    if (!modifyId) return;

    (async () => {
      try {
        const res = await fetch(`/api/order/modify?orderId=${encodeURIComponent(modifyId)}`);
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setModifyWarning(data.error || "No se pudo cargar el pedido para modificarlo.");
          setModifyingOrder(null);
          return;
        }
        setModifyingOrder({
          id: data.orderId,
          shortId: data.shortId || String(data.orderId).slice(-8).toUpperCase(),
          storeName: data.storeName,
        });
        if (data.unavailable?.length) {
          setModifyWarning(`No se pudieron incluir: ${data.unavailable.join(", ")}`);
        } else {
          setModifyWarning("");
        }
        const p = data.prefill;
        if (p) {
          if (p.fulfillmentType === "PICKUP" || p.fulfillmentType === "DELIVERY") setFulfillmentType(p.fulfillmentType);
          if (p.paymentMethod === "CASH" || p.paymentMethod === "ONLINE" || p.paymentMethod === "TRANSFERENCIA") setPaymentMethod(p.paymentMethod);
          if (p.customerName) setCustomerName(p.customerName);
          if (p.customerPhone) setCustomerPhone(p.customerPhone);
          if (p.customerAddress) setCustomerAddress(p.customerAddress);
          if (p.customerLat) setCustomerLat(p.customerLat);
          if (p.customerLng) setCustomerLng(p.customerLng);
          if (p.notes) setNotes(p.notes);
        }
        await refresh();
      } catch {
        setModifyWarning("Error al cargar el pedido para modificarlo.");
      }
    })();
  }, []);

  useEffect(() => {
    if (fulfillmentType !== "DELIVERY" || !storeLat || !storeLng || !customerLat || !customerLng) {
      return;
    }
    let cancelled = false;
    const params = new URLSearchParams({
      storeLat: String(storeLat),
      storeLng: String(storeLng),
      customerLat: String(customerLat),
      customerLng: String(customerLng),
    });
    fetch(`/api/delivery/distance?${params.toString()}`)
      .then((r) => r.json().catch(() => null))
      .then((data) => {
        if (!cancelled && data?.ok && data.routeKm != null) setRouteKm(data.routeKm);
      })
      .catch(() => { if (!cancelled) setRouteKm(null); });
    return () => { cancelled = true; };
  }, [fulfillmentType, storeLat, storeLng, customerLat, customerLng]);

  const updateQuantity = async (item: CartItem, delta: number) => {
    const next = Math.max(0, Math.min(99, item.quantity + delta));
    if (next === item.quantity) return;
    const key = `${item.product.id}-${item.variantId || ""}-${item.weightGrams || ""}-${item.comboKey}`;
    setUpdatingQty((prev) => ({ ...prev, [key]: true }));
    await fetch("/api/cart/items", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId: item.product.id, quantity: next, variantId: item.variantId || undefined, weightGrams: item.weightGrams || undefined, comboKey: item.comboKey }),
    });
    await refresh();
    setUpdatingQty((prev) => ({ ...prev, [key]: false }));
  };

  const removeItem = async (item: CartItem) => {
    const key = `${item.product.id}-${item.variantId || ""}-${item.weightGrams || ""}-${item.comboKey}`;
    setUpdatingQty((prev) => ({ ...prev, [key]: true }));
    await fetch("/api/cart/items", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId: item.product.id, variantId: item.variantId || undefined, weightGrams: item.weightGrams || undefined, comboKey: item.comboKey }),
    });
    await refresh();
  };

  async function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) { setCouponError("Ingresa un c├│digo."); return; }
    setCouponLoading(true);
    setCouponError("");
    setAppliedCoupon(null);
    setCouponStatus("");
    const res = await fetch("/api/checkout/coupon", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    setCouponLoading(false);
    if (!res.ok || !data.ok) {
      setCouponStatus("inactive");
      setCouponError(data.error || "Cup├│n inv├ílido.");
      return;
    }
    setCouponStatus("active");
    setAppliedCoupon({ id: data.coupon.id, code: data.coupon.code, discountCents: data.coupon.discountCents });
    setCouponInput("");
    toast.success(`Cup├│n aplicado: ${data.coupon.code}`);
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponError("");
    setCouponStatus("");
  }

  const handleCheckout = async () => {
    // Advance steps through the wizard; only submit on the last step
    if (currentStep < 3) {
      if (currentStep === 2 && fulfillmentType === "DELIVERY") {
        if (!customerAddress.trim()) { setError("Ingresa una direcci├│n de entrega."); return; }
        if (!customerLat || !customerLng) { setError("Selecciona tu ubicaci├│n en el mapa."); return; }
      }
      setError(null);
      setCurrentStep(currentStep + 1);
      return;
    }

    // Submit (step 3)
    if (fulfillmentType === "DELIVERY") {
      if (!customerAddress.trim()) { setError("Ingresa una direcci├│n de entrega."); return; }
      if (!customerLat || !customerLng) { setError("Selecciona tu ubicaci├│n en el mapa."); return; }
    }
    if (!customerName.trim()) { setError("Ingresa tu nombre."); return; }
    if (!customerPhone.trim()) { setError("Ingresa tu tel├®fono."); return; }
    if (paymentMethod === "TRANSFERENCIA" && !paymentEvidenceUrl) {
      setError("Sube la captura de tu transferencia para continuar.");
      return;
    }

    setCheckoutLoading(true);
    setError(null);
    const body: Record<string, unknown> = {
      fulfillmentType,
      paymentMethod,
      customerName,
      customerPhone,
      customerAddress: customerAddress || undefined,
      customerLat: customerLat || undefined,
      customerLng: customerLng || undefined,
      notes: notes || undefined,
    };
    if (appliedCoupon) body.couponCode = appliedCoupon.code;
    if (modifyingOrder) body.modifyOrderId = modifyingOrder.id;
    if (paymentMethod === "TRANSFERENCIA") {
      body.paymentEvidenceUrl = paymentEvidenceUrl || undefined;
      body.paymentReference = paymentReference || undefined;
    }
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    setCheckoutLoading(false);
    if (!res.ok || !data?.ok) {
      setError(data?.error ?? "No se pudo crear el pedido.");
      return;
    }
    if (data.error && paymentMethod === "ONLINE") {
      toast.error(data.error + ". Volv├® al carrito para cambiar el m├®todo de pago.");
      router.push("/carrito");
      return;
    }
    if (data.paymentUrl) {
      window.location.href = data.paymentUrl;
    } else {
      router.push(`/pedido/${data.orderId}`);
    }
  };

  const handleAddressSelect = (address: Address) => {
    setSelectedAddressId(address.id);
    setCustomerAddress([address.street, address.city, address.state, address.zipCode].filter(Boolean).join(", "));
    setCustomerLat(address.latitude ?? null);
    setCustomerLng(address.longitude ?? null);
  };

  const handleAddAddress = () => {
    setEditingAddress(null);
    setShowAddressModal(true);
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);
    setShowAddressModal(true);
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses(prev => prev.filter(a => a.id !== id));
    if (selectedAddressId === id) setSelectedAddressId(null);
  };

  const handleClearCart = async () => {
    const itemsCopy = [...(items ?? [])];
    for (const item of itemsCopy) {
      await fetch("/api/cart/items", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId: item.product.id, variantId: item.variantId || undefined, weightGrams: item.weightGrams || undefined, comboKey: item.comboKey }),
      });
    }
    await refresh();
  };

  const cancelModify = () => {
    setModifyingOrder(null);
    setModifyWarning("");
    router.replace("/carrito");
    refresh();
  };

  if (loading) return <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10"><SkeletonCard showImage={false} showTitle={true} showDescription={true} showFooter={true} /></main>;

  const hasUnavailable = (items ?? []).some((i) => i.product.isUnavailable);

    const view: CartViewProps = {
      items, loading, error, setError, currentStep, setCurrentStep, steps, addresses, setAddresses,
      selectedAddressId, handleAddressSelect, handleAddAddress, handleEditAddress, handleDeleteAddress,
      isPremium, fulfillmentType, setFulfillmentType, customerAddress, setCustomerAddress, customerLat,
      setCustomerLat, customerLng, setCustomerLng, customerName, setCustomerName, customerPhone,
      setCustomerPhone, notes, setNotes, currency, total, subtotal, deliveryFee, couponDiscount,
      appliedCoupon, applyCoupon, removeCoupon, couponInput, setCouponInput, couponLoading, couponError,
      couponStatus, setCouponStatus, checkoutLoading, handleCheckout, hasOnlinePayment, hasTransferencia,
      store, paymentMethod, setPaymentMethod, paymentEvidenceUrl, setPaymentEvidenceUrl, paymentReference,
      setPaymentReference, evidenceError, setEvidenceError, evidenceUploading, setEvidenceUploading,
      setSelectedPaymentId, getEffectivePrice, updateQuantity, removeItem, updatingQty,
    };
  return (
    <>
      <Toaster />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24">
        {/* Stepper */}
        <Stepper steps={steps} current={currentStep - 1} variant="default" showNumbers={true} className="mb-6" />

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Carrito de compras</h1>
            <p className="mt-1 text-sm text-[color:var(--muted)]">
              {(items ?? []).length} producto{(items ?? []).length !== 1 ? "s" : ""}
              {store && (
                <> en <Link className="font-medium text-[var(--accent-strong)] hover:underline" href={`/tienda/${store.slug}`}>{store.name}</Link></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(items ?? []).length > 0 && (
              <Button variant="outline" size="sm" onClick={handleClearCart} leftIcon={
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              }>
                Vaciar
              </Button>
            )}
            <Link href="/tiendas" className="hidden sm:flex items-center gap-1.5 text-sm text-[var(--accent-strong)] hover:underline">
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Seguir comprando
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 flex items-start gap-3">
            <svg aria-hidden="true" className="h-5 w-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{error}
              {activeOrder && !modifyingOrder && (
                <a href={`/pedido/${activeOrder.id}`} className="ml-2 font-semibold underline">Ver pedido activo</a>
              )}
            </span>
          </div>
        )}

        {modifyingOrder && (
          <div className="mb-6 rounded-xl border border-blue-300 bg-blue-50 px-5 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <div className="text-sm font-semibold text-blue-800">
                  Modificando el pedido #{modifyingOrder.shortId}
                  {modifyingOrder.storeName ? ` de ${modifyingOrder.storeName}` : ""}
                </div>
                <div className="mt-1 text-sm text-blue-700">
                  Al confirmar, el pedido actualizado reemplazar├í al anterior.
                </div>
                {modifyWarning && (
                  <div className="mt-1 text-xs text-blue-700">ÔÜá {modifyWarning}</div>
                )}
              </div>
              <button type="button" onClick={cancelModify} className="shrink-0 rounded-lg border border-blue-300 px-3 py-1.5 text-xs font-medium text-blue-700 bg-[var(--card-bg)] hover:bg-blue-100">
                Cancelar modificaci├│n
              </button>
            </div>
          </div>
        )}

        {!modifyingOrder && activeOrder && (
          <div className="mb-6 rounded-xl border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-5 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <div className="text-sm font-semibold text-[color:var(--warning)]">
                  Ya tienes un pedido activo en {activeOrder.storeName}
                </div>
                <div className="mt-1 text-sm text-[color:var(--warning)]">
                  Solo puedes tener un pedido a la vez. Modif├¡calo o canc├®lalo antes de crear otro.
                </div>
              </div>
              <a href={`/pedido/${activeOrder.id}`} className="shrink-0 rounded-lg border border-[var(--warning)]/40 bg-[var(--card-bg)] px-3 py-1.5 text-xs font-medium text-[color:var(--warning)] hover:bg-[var(--warning-soft)]">
                Ver pedido
              </a>
            </div>
          </div>
        )}

        {(items ?? []).length > 0 && (
          <div className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] px-5 py-4 text-sm text-[color:var(--muted)] flex items-start gap-3">
            <svg aria-hidden="true" className="h-5 w-5 shrink-0 mt-0.5 text-[var(--accent-strong)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <div>
              <div className="font-medium text-[var(--foreground)]">Normas de tu pedido</div>
              <p className="mt-1 text-xs">
                Podr├ís <strong>modificar</strong> o <strong>cancelar</strong> tu pedido mientras la tienda no lo haya confirmado, y
                cancelarlo hasta <strong>5 minutos despu├®s</strong> de la confirmaci├│n. Pasada esa ventana, tu pedido llegar├í a su
                destino y ya no podr├í cancelarse.
              </p>
            </div>
          </div>
        )}

        {(items ?? []).length === 0 ? (
          <EmptyState
            illustration="cart"
            title="Tu carrito est├í vac├¡o"
            description="Agrega productos de tus tiendas favoritas y rec├¡belos en la comodidad de tu hogar."
            action={{ label: "Explorar tiendas", href: "/tiendas", variant: "primary" }}
          />
        ) : hasUnavailable ? (
          <Card variant="outlined" className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <svg aria-hidden="true" className="h-6 w-6 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
                <div>
                  <h3 className="font-semibold text-red-800">Productos agotados</h3>
                  <p className="mt-1 text-sm text-red-600">Algunos productos ya no est├ín disponibles. Ret├¡ralos para continuar.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <CartItemsSection {...view} />

            {/* Right: Summary + Steps */}
            <div className="lg:col-span-2 space-y-4">
              <CartSummarySection {...view} />

              <CartDeliverySection {...view} />

              <CartPaymentSection {...view} />
            </div>
          </div>
        )}

        {/* Mobile Sticky Footer */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[var(--card-bg)] border-t border-[var(--border)] p-4 shadow-xl z-50 safe-area-bottom">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
            <div className="flex-1">
              <p className="text-xs text-[color:var(--muted)]">Total</p>
              <p className="text-2xl font-bold text-[var(--foreground)]">{formatMoney(total, currency)}</p>
            </div>
            <Button 
              variant="primary" 
              size="xl" 
              fullWidth 
              loading={checkoutLoading}
              onClick={handleCheckout}
            >
              {currentStep < 3 ? `Paso ${currentStep + 1}` : "Confirmar y pagar"}
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
