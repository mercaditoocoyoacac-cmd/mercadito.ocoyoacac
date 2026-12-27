import type { Session } from "next-auth";
import type { MouseEvent as ReactMouseEvent, RefObject } from "react";

export interface NavContext {
  data: Session | null;
  role: string | undefined;
  pathname: string;
  isActive: (path: string) => boolean;
  isVendor: boolean;
  isDelivery: boolean;
  isAdmin: boolean;
  additionalRoles: string[];
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  vendorMenuOpen: boolean;
  setVendorMenuOpen: (open: boolean) => void;
  menuRef: RefObject<HTMLDivElement | null>;
  navigateTo: (href: string) => void;
  handleMobileNav: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
  switchRole: (newRole: string) => Promise<void>;
}
