




import { Button, Input, Card, CardContent, formatMoney } from "@/components/ui/design-system";

import type { CartViewProps } from "@/components/cart/cartTypes";


export function CartSummarySection(props: CartViewProps) {
  const { appliedCoupon, applyCoupon, checkoutLoading, couponDiscount, couponError, couponInput, couponLoading, couponStatus, currency, currentStep, deliveryFee, handleCheckout, removeCoupon, setCouponInput, setCouponStatus, setCurrentStep, subtotal, total } = props;
  return (
    <>
              {/* Step 1: Cart Summary */}
              <Card variant="elevated" className="lg:sticky lg:top-20">
                <CardContent className="p-5 space-y-5">
                  <h2 className="font-semibold text-sm">Resumen del pedido</h2>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[color:var(--muted)]">Subtotal</span>
                      <span>{formatMoney(subtotal, currency)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[color:var(--muted)]">Env├¡o</span>
                      <span className={deliveryFee > 0 ? "font-medium" : "text-green-600 font-medium"}>
                        {deliveryFee > 0 ? formatMoney(deliveryFee, currency) : "No aplica"}
                      </span>
                    </div>

                    {/* Coupon */}
                    <div>
                      {appliedCoupon ? (
                        <div className="rounded-lg bg-green-50 px-3 py-2 text-sm space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex h-2 w-2 rounded-full bg-green-500" />
                              <span className="text-green-700 font-medium">Activo</span>
                              <span className="text-green-600 font-mono">({appliedCoupon.code})</span>
                            </div>
                            <Button variant="ghost" size="sm" onClick={removeCoupon} leftIcon={<svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>} />
                          </div>
                          <div className="text-green-700 font-semibold">-{formatMoney(couponDiscount, currency)}</div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Input
                            value={couponInput}
                            onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponStatus(""); }}
                            placeholder="C├│digo de cup├│n"
                            size="sm"
                            onKeyDown={(e) => { if (e.key === "Enter") applyCoupon(); }}
                          />
                          <Button size="sm" onClick={applyCoupon} disabled={couponLoading || !couponInput.trim()} loading={couponLoading}>
                            Aplicar
                          </Button>
                        </div>
                      )}
                      {couponError && (
                        <div className="mt-1.5 rounded-lg bg-red-50 border border-red-200 px-3 py-2">
                          <div className="flex items-center gap-1.5 text-xs text-red-700">
                            <span className={`inline-flex h-2 w-2 rounded-full ${couponStatus === "inactive" ? "bg-[var(--danger)]" : "bg-[var(--muted)]"}`} />
                            <span className="font-medium">{couponStatus === "inactive" ? "Inactivo" : "Error"}</span>
                            <span>ÔÇö {couponError}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <hr className="border-[var(--border)]" />
                    <div className="flex justify-between text-base font-bold">
                      <span>Total</span>
                      <span className="text-lg">{formatMoney(total, currency)}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="text-xs text-green-600 text-right">Ahorras {formatMoney(couponDiscount, currency)}</div>
                    )}
                  </div>

                  {/* Step Navigation */}
                  <div className="pt-4 border-t border-[var(--border)]">
                    <div className="flex gap-2">
                      {currentStep > 1 && (
                        <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)} fullWidth>
                          ÔåÉ Atr├ís
                        </Button>
                      )}
                      <Button 
                        variant="primary" 
                        size="lg" 
                        fullWidth 
                        loading={checkoutLoading}
                        onClick={handleCheckout}
                      >
                        {currentStep < 3 ? `Continuar al paso ${currentStep + 1}` : "Confirmar y pagar"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
    </>
  );
}
