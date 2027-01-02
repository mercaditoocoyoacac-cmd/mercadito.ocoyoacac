import type { Dispatch, SetStateAction } from "react";

export type CartItem = {
  quantity: number;
  weightGrams: number | null;
  variantId: string | null;
  comboKey: string;
  comboSummary: string | null;
  comboError: string | null;
  comboExtraCents: number;
  variant: { id: string; name: string; priceCents: number } | null;
  product: {
    id: string;
    name: string;
    priceCents: number;
    currency: string;
    imageUrl: string | null;
    sellByWeight: boolean;
    isUnavailable: boolean;
    isCombo: boolean;
    isPromotion: boolean;
    promotionPriceCents: number | null;
    promotionEndDate: string | null;
    store: {
      id: string;
      name: string;
      slug: string;
      acceptsMercadoPago: boolean;
      hasOnlinePayment: boolean;
      hasTransferencia: boolean;
      transferBankName: string | null;
      transferAccountHolder: string | null;
      transferClabe: string | null;
      latitude: number | null;
      longitude: number | null;
      plan: string;
      isPremium?: boolean;
    };
  };
};

export type StorePromotion = {
  id: string;
  title: string;
  requiresCoupon: boolean;
  discountPercentage: number | null;
  products: {
    promoPriceCents: number | null;
    quantity: number;
    product: { id: string };
  }[];
};

export type Address = {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
  instructions?: string;
};

export type PaymentMethod = {
  id: string;
  type: "cash" | "card" | "transfer" | "wallet";
  label: string;
  description?: string;
  isConfigured?: boolean;
  isDefault?: boolean;
  details?: {
    last4?: string;
    brand?: string;
    expiry?: string;
    bankName?: string;
    accountHolder?: string;
    clabe?: string;
  };
};

export interface CartViewProps {
  items: CartItem[] | null;
  loading: boolean;
  error: string | null;
  setError: Dispatch<SetStateAction<string | null>>;
  currentStep: number;
  setCurrentStep: Dispatch<SetStateAction<number>>;
  steps: { label: string; href?: string }[];
  addresses: Address[];
  setAddresses: Dispatch<SetStateAction<Address[]>>;
  selectedAddressId: string | null;
  handleAddressSelect: (address: Address) => void;
  handleAddAddress: () => void;
  handleEditAddress: (address: Address) => void;
  handleDeleteAddress: (id: string) => void;
  isPremium: boolean;
  fulfillmentType: "PICKUP" | "DELIVERY";
  setFulfillmentType: Dispatch<SetStateAction<"PICKUP" | "DELIVERY">>;
  customerAddress: string;
  setCustomerAddress: Dispatch<SetStateAction<string>>;
  customerLat: number | null;
  setCustomerLat: Dispatch<SetStateAction<number | null>>;
  customerLng: number | null;
  setCustomerLng: Dispatch<SetStateAction<number | null>>;
  customerName: string;
  setCustomerName: Dispatch<SetStateAction<string>>;
  customerPhone: string;
  setCustomerPhone: Dispatch<SetStateAction<string>>;
  notes: string;
  setNotes: Dispatch<SetStateAction<string>>;
  currency: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  couponDiscount: number;
  appliedCoupon: { id: string; code: string; discountCents: number } | null;
  applyCoupon: () => unknown;
  removeCoupon: () => void;
  couponInput: string;
  setCouponInput: Dispatch<SetStateAction<string>>;
  couponLoading: boolean;
  couponError: string;
  couponStatus: "" | "active" | "inactive";
  setCouponStatus: Dispatch<SetStateAction<"" | "active" | "inactive">>;
  checkoutLoading: boolean;
  handleCheckout: () => unknown;
  hasOnlinePayment: boolean;
  hasTransferencia: boolean;
  store: CartItem["product"]["store"] | undefined;
  paymentMethod: "CASH" | "ONLINE" | "TRANSFERENCIA";
  setPaymentMethod: Dispatch<SetStateAction<"CASH" | "ONLINE" | "TRANSFERENCIA">>;
  paymentEvidenceUrl: string;
  setPaymentEvidenceUrl: Dispatch<SetStateAction<string>>;
  paymentReference: string;
  setPaymentReference: Dispatch<SetStateAction<string>>;
  evidenceError: string;
  setEvidenceError: Dispatch<SetStateAction<string>>;
  evidenceUploading: boolean;
  setEvidenceUploading: Dispatch<SetStateAction<boolean>>;
  setSelectedPaymentId: Dispatch<SetStateAction<string | null>>;
  getEffectivePrice: (item: CartItem) => number;
  updateQuantity: (item: CartItem, delta: number) => unknown;
  removeItem: (item: CartItem) => unknown;
  updatingQty: Record<string, boolean>;
}
