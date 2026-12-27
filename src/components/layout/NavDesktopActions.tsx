import Link from "next/link";
import { signOut } from "next-auth/react";
import { DarkModeToggle } from "@/components/ui/DarkModeToggle";
import { NotificationBell } from "@/components/ui/NotificationBell";
import type { NavContext } from "@/components/layout/navTypes";

export function NavDesktopActions(props: NavContext) {
  const { data, role, additionalRoles, switchRole } = props;
  return (
          <div className="hidden md:flex items-center gap-3">
            {data?.user && role && role !== "VENDOR" && role !== "ADMIN" && (
              <Link
                href="/vendor/upgrade"
                className="rounded-lg border border-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent-soft)]"
              >
                Vender
              </Link>
            )}
            {role && role !== "DELIVERY" && !additionalRoles.includes("DELIVERY") && (
              <Link
                href="/delivery/registro"
                className="rounded-lg border border-[var(--accent-strong)] px-4 py-2 text-sm font-medium text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent-soft)]"
              >
                Repartir
              </Link>
            )}
            {role && role !== "CUSTOMER" && !additionalRoles.includes("CUSTOMER") && (
              <Link
                href="/registro"
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[color:var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
              >
                Comprar
              </Link>
            )}
            {data?.user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-medium truncate max-w-[150px]">{data.user.email}</div>
                  <div className="text-xs text-[color:var(--muted)] capitalize">{additionalRoles.includes("DISPATCH") ? "monitor de envíos" : role?.toLowerCase()}</div>
                </div>
                {additionalRoles.length > 0 && (
                  <div className="flex flex-col gap-1">
                    {additionalRoles.includes("DISPATCH") && (
                      <Link
                        href="/admin/envios"
                        className="rounded-lg border border-[var(--accent-strong)] px-2 py-1 text-xs font-medium text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent-soft)]"
                      >
                        Monitoreo
                      </Link>
                    )}
                    {additionalRoles.includes("DELIVERY") && role !== "DELIVERY" && (
                      <button
                        type="button"
                        onClick={() => switchRole("DELIVERY")}
                        className="rounded-lg border border-[var(--accent-strong)] px-2 py-1 text-xs font-medium text-[var(--accent-strong)] transition-colors hover:bg-[var(--accent-soft)]"
                      >
                        Repartidor
                      </button>
                    )}
                    {additionalRoles.includes("CUSTOMER") && role !== "CUSTOMER" && (
                      <button
                        type="button"
                        onClick={() => switchRole("CUSTOMER")}
                        className="rounded-lg border border-[var(--border)] px-2 py-1 text-xs font-medium text-[color:var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                      >
                        Cliente
                      </button>
                    )}
                    {additionalRoles.includes("VENDOR") && role !== "VENDOR" && (
                      <button
                        type="button"
                        onClick={() => switchRole("VENDOR")}
                        className="rounded-lg bg-[var(--accent)] px-2 py-1 text-xs font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
                      >
                        Vendedor
                      </button>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[color:var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                >
                  Salir
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-[color:var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  Registrarse
                </Link>
                <Link
                  href="/delivery/login"
                  className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[color:var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                >
                  Repartidor
                </Link>
              </div>
            )}
            {data?.user && <NotificationBell />}
            <DarkModeToggle />
          </div>
  );
}
