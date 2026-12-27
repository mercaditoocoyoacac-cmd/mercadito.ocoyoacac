


import { toast } from "sonner";

import { Button, Input, Card, CardContent, PaymentMethodCard, formatMoney } from "@/components/ui/design-system";

import type { CartViewProps } from "@/components/cart/cartTypes";


export function CartPaymentSection(props: CartViewProps) {
  const { currency, currentStep, evidenceError, evidenceUploading, hasOnlinePayment, hasTransferencia, paymentEvidenceUrl, paymentMethod, paymentReference, setEvidenceError, setEvidenceUploading, setPaymentEvidenceUrl, setPaymentMethod, setPaymentReference, setSelectedPaymentId, store, total, customerName, setCustomerName, customerPhone, setCustomerPhone, notes, setNotes } = props;
  return (
    <>
              {/* Step 3: Payment */}
              {currentStep >= 3 && (
                <Card variant="elevated">
                  <CardContent className="p-5 space-y-5">
                    <h2 className="font-semibold text-sm">M├®todo de pago</h2>
                    
                    <div className="space-y-3">
                      <PaymentMethodCard
                        method={{
                          id: "cash",
                          type: "cash",
                          label: "Efectivo",
                          description: "Paga al recibir tu pedido",
                          isConfigured: true,
                          isDefault: paymentMethod === "CASH",
                        }}
                        isSelected={paymentMethod === "CASH"}
                        onSelect={() => { setPaymentMethod("CASH"); setSelectedPaymentId("cash"); }}
                        requiredConfig={false}
                      />
                      {hasOnlinePayment && (
                        <PaymentMethodCard
                          method={{
                            id: "card",
                            type: "card",
                            label: "Tarjeta de cr├®dito/d├®bito",
                            description: "Pago seguro en l├¡nea con MercadoPago",
                            isConfigured: true,
                            isDefault: paymentMethod === "ONLINE",
                          }}
                          isSelected={paymentMethod === "ONLINE"}
                          onSelect={() => { setPaymentMethod("ONLINE"); setSelectedPaymentId("card"); }}
                          requiredConfig={false}
                        />
                      )}
                      {hasTransferencia && (
                        <PaymentMethodCard
                          method={{
                            id: "transfer",
                            type: "transfer",
                            label: "Transferencia SPEI",
                            description: "Paga por transferencia y sube tu captura",
                            isConfigured: true,
                            isDefault: paymentMethod === "TRANSFERENCIA",
                            details: {
                              bankName: store?.transferBankName,
                              accountHolder: store?.transferAccountHolder,
                              clabe: store?.transferClabe,
                            },
                          }}
                          isSelected={paymentMethod === "TRANSFERENCIA"}
                          onSelect={() => { setPaymentMethod("TRANSFERENCIA"); setSelectedPaymentId("transfer"); }}
                          requiredConfig={false}
                        />
                      )}
                    </div>

                    {paymentMethod === "TRANSFERENCIA" && (
                      <Card variant="outlined" className="border-purple-200 bg-purple-50">
                        <CardContent className="p-4 space-y-3">
                          <div className="text-xs font-semibold uppercase tracking-wide text-[color:var(--muted)]">Datos para transferir</div>
                          {store?.transferBankName && <div className="text-sm"><span className="font-medium">Banco:</span> {store.transferBankName}</div>}
                          {store?.transferAccountHolder && <div className="text-sm"><span className="font-medium">Titular:</span> {store.transferAccountHolder}</div>}
                          {store?.transferClabe && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm"><span className="font-medium">CLABE:</span> <span className="font-mono tracking-wider">{store.transferClabe.replace(/(.{4})/g, "$1 ")}</span></span>
                              <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard?.writeText(store.transferClabe ?? ""); toast.success("CLABE copiada"); }}>Copiar</Button>
                            </div>
                          )}

                          <div>
                            <label className="text-xs font-medium text-[color:var(--muted)]">Captura del comprobante</label>
                            <input aria-label="Captura del comprobante"
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setEvidenceUploading(true);
                                setEvidenceError("");
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                                  const data = await res.json();
                                  if (!res.ok || !data.ok) setEvidenceError(data.error || "Error al subir.");
                                  else setPaymentEvidenceUrl(data.url);
                                } catch { setEvidenceError("Error de red."); }
                                setEvidenceUploading(false);
                              }}
                              className="mt-1 block w-full text-sm"
                            />
                            {evidenceUploading && <div className="text-xs text-[color:var(--muted)]">Subiendo...</div>}
                            {evidenceError && <div className="text-xs text-red-600">{evidenceError}</div>}
                            {paymentEvidenceUrl && !evidenceUploading && (
                              <a href={paymentEvidenceUrl} target="_blank" rel="noreferrer" className="text-xs text-[var(--accent-strong)] hover:underline">Ver captura Ô£ô</a>
                            )}
                          </div>

                          <div>
                            <label className="text-xs font-medium text-[color:var(--muted)]">Referencia SPEI (opcional)</label>
                            <Input
                              value={paymentReference}
                              onChange={(e) => setPaymentReference(e.target.value.slice(0, 40))}
                              placeholder="Folio o referencia"
                              size="md"
                            />
                          </div>

                          <p className="text-xs text-[color:var(--muted)]">
                            Tu pedido se activar├í cuando el negocio verifique el pago. Total a transferir: <span className="font-semibold">{formatMoney(total, currency)}</span>
                          </p>
                        </CardContent>
                      </Card>
                    )}

                    {/* Customer Info */}
                    <div className="pt-4 border-t border-[var(--border)] space-y-4">
                      <h3 className="font-semibold text-sm">Tus datos</h3>
                      
                      <Input
                        label="Nombre completo"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Tu nombre"
                        required={true}
                        size="md"
                      />
                      
                      <Input
                        label="Tel├®fono"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="722..."
                        required={true}
                        size="md"
                      />

                      <div>
                        <label className="block text-xs font-medium text-[color:var(--muted)]">Notas (opcional)</label>
                        <textarea aria-label="Instrucciones de entrega, c├│digo de acceso, etc."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={2}
                          className="mt-1 w-full rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 resize-none"
                          placeholder="Instrucciones de entrega, c├│digo de acceso, etc."
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
    </>
  );
}
