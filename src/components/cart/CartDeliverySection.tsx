



import dynamic from "next/dynamic";
import { Button, Input, Card, CardContent, Badge, Skeleton, AddressList } from "@/components/ui/design-system";

import type { CartViewProps } from "@/components/cart/cartTypes";
const LocationPicker = dynamic(
  () => import("@/components/maps/LocationPicker"),
  { ssr: false, loading: () => <Skeleton className="h-64 w-full rounded-xl" /> }
);

export function CartDeliverySection(props: CartViewProps) {
  const { addresses, currentStep, customerAddress, customerLat, customerLng, fulfillmentType, handleAddAddress, handleAddressSelect, handleDeleteAddress, handleEditAddress, isPremium, selectedAddressId, setAddresses, setCurrentStep, setCustomerAddress, setCustomerLat, setCustomerLng, setError, setFulfillmentType } = props;
  return (
    <>
              {/* Step 2: Delivery Details */}
              {currentStep >= 2 && (
                <Card variant="elevated">
                  <CardContent className="p-5 space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-semibold text-sm">Tipo de entrega</h2>
                      <Badge variant={fulfillmentType === "PICKUP" ? "success" : "info"} size="sm">
                        {fulfillmentType === "PICKUP" ? "Recoger en tienda" : "Env├¡o a domicilio"}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant={fulfillmentType === "PICKUP" ? "primary" : "outline"}
                        onClick={() => { setFulfillmentType("PICKUP"); setCurrentStep(3); }}
                        fullWidth
                      >
                        <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        Recoger en tienda
                      </Button>
                      <Button
                        variant={fulfillmentType === "DELIVERY" ? "primary" : "outline"}
                        onClick={() => {
                          setFulfillmentType("DELIVERY");
                          if (!customerAddress.trim() || !customerLat || !customerLng) {
                            setError("Marca tu punto de entrega y llena tu direcci├│n antes de continuar.");
                            return;
                          }
                          setCurrentStep(3);
                        }}
                        fullWidth
                        disabled={!isPremium}
                      >
                        <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2-1m6 0l2 1m-2-1v-4a1 1 0 011-1h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V16l-2 1m-6-3h4m-8 3h8" /></svg>
                        Env├¡o a domicilio
                        {!isPremium && <Badge variant="warning" size="sm" className="ml-1">Membres├¡a</Badge>}
                      </Button>
                    </div>

                    {fulfillmentType === "DELIVERY" && (
                      <div className="space-y-4 pt-4 border-t border-[var(--border)]">
                        <div>
                          <label className="block text-xs font-medium text-[color:var(--muted)]">Direcci├│n de entrega</label>
                          <Input
                            value={customerAddress}
                            onChange={(e) => setCustomerAddress(e.target.value)}
                            placeholder="Calle, n├║mero, colonia, c├│digo postal..."
                            size="md"
                            required={true}
                          />
                        </div>

                        <AddressList
                          addresses={addresses}
                          selectedId={selectedAddressId}
                          onSelect={handleAddressSelect}
                          onAdd={handleAddAddress}
                          onEdit={handleEditAddress}
                          onDelete={handleDeleteAddress}
                          onSetDefault={(id) => {
                            setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
                          }}
                        />

                        <div>
                          <label className="block text-xs font-medium text-[color:var(--muted)]">Ubica tu direcci├│n en el mapa</label>
                          <LocationPicker
                            latitude={customerLat}
                            longitude={customerLng}
                            onLocationChange={(lat, lng) => { setCustomerLat(lat); setCustomerLng(lng); }}
                          />
                          {customerLat && customerLng && (
                            <p className="mt-1.5 flex items-center gap-1 text-xs text-green-600 font-medium">
                              <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                              Punto de entrega marcado
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
    </>
  );
}
