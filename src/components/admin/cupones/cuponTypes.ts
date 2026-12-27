




export type Store = { id: string; name: string; slug: string };
export type User = { id: string; name: string | null; email: string; role: string; createdAt: string };
export type StoreCoupon = {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minPurchaseCents: number | null;
  maxUses: number | null;
  usedCount: number;
  maxUsesPerUser: number | null;
  userRegisteredBefore: string | null;
  storeCreatedBefore: string | null;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  stores: { store: Store }[];
  users: { user: User }[];
};
export type MembershipCoupon = {
  id: string;
  code: string;
  plan?: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxUses: number | null;
  maxUsesPerStore: number | null;
  usedCount: number;
  userRegisteredBefore: string | null;
  storeCreatedBefore: string | null;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  users: { user: User }[];
};

export const MEMBERSHIP_PRICE = 83000;
export const SOLO_DELIVERY_PRICE = 29900;

export const emptyStoreForm = {
  storeIds: [] as string[],
  userIds: [] as string[],
  code: "",
  discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
  discountValue: 0,
  minPurchaseCents: "",
  maxUses: "",
  maxUsesPerUser: "",
  userRegisteredBefore: "",
  storeCreatedBefore: "",
  startsAt: "",
  expiresAt: "",
};

export const emptyMemberForm = {
  code: "",
  plan: "MEMBER" as "SOLO_DELIVERY" | "MEMBER",
  description: "",
  discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
  discountValue: 0,
  maxUses: "",
  maxUsesPerStore: "",
  userIds: [] as string[],
  userRegisteredBefore: "",
  storeCreatedBefore: "",
  startsAt: "",
  expiresAt: "",
};

