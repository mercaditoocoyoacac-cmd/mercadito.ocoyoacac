




import { Button, Card, CardContent, Badge, formatMoney } from "@/components/ui/design-system";

import type { CartViewProps } from "@/components/cart/cartTypes";


export function CartItemsSection(props: CartViewProps) {
  const { getEffectivePrice, items, removeItem, updateQuantity, updatingQty } = props;
  return (
    <>
            {/* Left: Items */}
            <div className="lg:col-span-3 space-y-4">
              {(items ?? []).map((item) => {
                const basePrice = item.variant?.priceCents ?? item.product.priceCents;
                const effectivePrice = getEffectivePrice(item);
                const hasPromo = effectivePrice < basePrice;
                const lineTotal = item.product.sellByWeight && item.weightGrams
                  ? Math.round((item.weightGrams / 1000) * effectivePrice) * item.quantity
                  : item.quantity * effectivePrice;
                const cartKey = `${item.product.id}-${item.variantId || ""}-${item.weightGrams || ""}-${item.comboKey}`;
                const isUpdating = updatingQty[cartKey];

                return (
                  <Card key={cartKey} variant="default" hover={false} className={`${item.product.isUnavailable ? "border-red-200 bg-red-50/50" : ""}`}>
                    <CardContent className="p-4 gap-4">
                      <div className="flex items-start gap-4">
                        <div className="relative h-16 w-16 shrink-0 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center overflow-hidden">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <svg aria-hidden="true" className="h-7 w-7 text-[var(--accent-strong)]/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                          )}
                          {item.product.isUnavailable && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">Agotado</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-sm">{item.product.name}</h3>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[color:var(--muted)]">
                                {item.variant && <Badge variant="neutral" size="sm">{item.variant.name}</Badge>}
                                {item.weightGrams && <Badge variant="neutral" size="sm">{item.weightGrams}g</Badge>}
                                {item.comboSummary && <span className="w-full">Incluye: {item.comboSummary}</span>}
                                {item.comboError && <span role="alert" className="w-full font-medium text-red-700">{item.comboError}</span>}
                                {item.product.sellByWeight ? (
                                  <span>{formatMoney(effectivePrice, item.product.currency)} / kg</span>
                                ) : (
                                  <span className="flex items-center gap-1.5">
                                    <span className={hasPromo ? "font-bold text-[var(--accent-strong)]" : ""}>{formatMoney(effectivePrice, item.product.currency)}</span>
                                    {hasPromo && <span className="text-[color:var(--muted)] line-through text-[10px]">{formatMoney(basePrice, item.product.currency)}</span>}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-semibold text-sm">{formatMoney(lineTotal, item.product.currency)}</div>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-[var(--border)] overflow-hidden">
                              <Button variant="ghost" size="sm" onClick={() => updateQuantity(item, -1)} disabled={isUpdating || item.quantity <= 1 || item.product.isUnavailable} aria-label="Disminuir">
                                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                              </Button>
                              <span className="flex h-9 min-w-[2.5rem] items-center justify-center border-x border-[var(--border)] text-sm font-medium bg-[var(--card-bg)]">{item.quantity}</span>
                              <Button variant="ghost" size="sm" onClick={() => updateQuantity(item, 1)} disabled={isUpdating || item.quantity >= 99 || item.product.isUnavailable} aria-label="Aumentar">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                              </Button>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => removeItem(item)} className="text-red-500 hover:text-red-700" aria-label="Eliminar">
                              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
    </>
  );
}
