import Link from "next/link";
import { signOut } from "next-auth/react";
import { DarkModeToggle } from "@/components/ui/DarkModeToggle";
import { NotificationBell } from "@/components/ui/NotificationBell";
import type { NavContext } from "@/components/layout/navTypes";

export function NavMobileMenu(props: NavContext) {
  const { data, role, pathname, isActive, isVendor, isDelivery, isAdmin, additionalRoles, setMenuOpen, handleMobileNav } = props;
  return (
          <div className="md:hidden max-h-[calc(100vh-4rem)] max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[var(--border)] bg-white/95 backdrop-blur-md">
            <nav className="flex flex-col gap-1 p-4">
              <Link
                href="/promociones"
                onClick={handleMobileNav}
                className={`rounded-lg px-4 py-3 text-sm font-medium ${
                  isActive("/promociones") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                }`}
              >
                Promociones
              </Link>
              <Link
                href="/tiendas"
                onClick={handleMobileNav}
                className={`rounded-lg px-4 py-3 text-sm font-medium ${
                  isActive("/tiendas") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                }`}
              >
                Tiendas
              </Link>
              <Link
                href="/carrito"
                onClick={handleMobileNav}
                className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                  isActive("/carrito") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                }`}
              >
                Carrito
              </Link>
              
              {data?.user && (
                <>
                  <Link
                    href="/mis-pedidos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                      isActive("/mis-pedidos") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Mis pedidos
                  </Link>
                  {role !== "ADMIN" && (
                    <Link
                      href="/mensajes"
                      onClick={handleMobileNav}
                      className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                        isActive("/mensajes") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                      }`}
                    >
                      Mensajes
                    </Link>
                  )}
                  <Link
                    href="/perfil"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                      isActive("/perfil") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Mi perfil
                  </Link>
                  <Link
                    href="/perfil/dispositivos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                      isActive("/perfil/dispositivos") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Dispositivos
                  </Link>
                </>
              )}
              
              {isAdmin ? (
                <>
                  <div className="my-2 border-t border-[var(--border)]"></div>
                  <div className="px-4 py-2 text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wide">Administración</div>
                  <Link
                    href="/admin"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Dashboard Admin
                  </Link>
                  <Link
                    href="/admin/mensajes"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/mensajes" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Mensajes
                  </Link>
                  <Link
                    href="/admin/zonas-envio"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/zonas-envio" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Zonas Envío
                  </Link>
                  <Link
                    href="/admin/envios"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/envios" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Envíos
                  </Link>
                  <Link
                    href="/admin/membresias"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/membresias" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Membresías
                  </Link>
                  <Link
                    href="/admin/usuarios"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/usuarios" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Usuarios
                  </Link>
                  <Link
                    href="/admin/publicidad"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/publicidad" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    📣 Publicidad
                  </Link>
                  <Link
                    href="/admin/pedidos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/pedidos" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Pedidos
                  </Link>
                  <Link
                    href="/admin/tiendas"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/tiendas" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Tiendas
                  </Link>
                  <Link
                    href="/admin/categorias"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/categorias" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Categorías
                  </Link>
                  <Link
                    href="/admin/productos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/productos" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Productos
                  </Link>
                  <Link
                    href="/admin/combos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/combos" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Combos
                  </Link>
                  <Link
                    href="/admin/mercado-pago"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/mercado-pago" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    MercadoPago
                  </Link>
                  <Link
                    href="/admin/cupones"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/cupones" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Cupones
                  </Link>
                  <Link
                    href="/admin/membresia-cupones"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/membresia-cupones" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Cupones Membresía
                  </Link>
                  <Link
                    href="/admin/promociones"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/admin/promociones" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Promociones
                  </Link>
                </>
              ) : isVendor ? (
                <>
                  <div className="my-2 border-t border-[var(--border)]"></div>
                  <div className="px-4 py-2 text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wide">Mi Tienda</div>
                  <Link
                    href="/vendor"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/vendor" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/vendor/mi-tienda"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/vendor/mi-tienda" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Editar Tienda
                  </Link>
                  <Link
                    href="/vendor/membresia"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/vendor/membresia" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Membresía
                  </Link>
                  <Link
                    href="/vendor/productos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname.startsWith("/vendor/productos") ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Mis Productos
                  </Link>
                  <Link
                    href="/vendor/productos/nuevo"
                    onClick={handleMobileNav}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--accent-strong)]"
                  >
                    + Nuevo Producto
                  </Link>
                  <Link
                    href="/vendor/cupones"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/vendor/cupones" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Cupones
                  </Link>
                  <Link
                    href="/vendor/recibos"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/vendor/recibos" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Recibos
                  </Link>
                  <Link
                    href="/vendor/promociones"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                      pathname === "/vendor/promociones" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    Promociones
                  </Link>
                </>
              ) : isDelivery ? (
                <>
                  <Link
                    href="/delivery"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                      pathname === "/delivery" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                    </svg>
                    Mis entregas
                  </Link>
                  <Link
                    href="/delivery/escanear"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                      pathname === "/delivery/escanear" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    Escanear QR
                  </Link>
                  <Link
                    href="/delivery/horarios"
                    onClick={handleMobileNav}
                    className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                      pathname === "/delivery/horarios" ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[color:var(--muted)]"
                    }`}
                  >
                    <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
                    </svg>
                    Mis horarios
                  </Link>
                </>
              ) : null}
              
              <div className="my-2 border-t border-[var(--border)]"></div>
              
              {data?.user && (
                <>
                  <div className="text-xs text-[color:var(--muted)]">
                    {data.user.email}
                  </div>
                  {additionalRoles.includes("DISPATCH") && (
                    <Link
                      href="/admin/envios"
                      onClick={handleMobileNav}
                      className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--accent-strong)]"
                    >
                      Monitoreo de envíos
                    </Link>
                  )}
                  {role !== "VENDOR" && role !== "ADMIN" && (
                    <Link
                      href="/vendor/upgrade"
                      onClick={handleMobileNav}
                      className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--accent-strong)]"
                    >
                      Convertirme en vendedor
                    </Link>
                  )}
                  {role !== "DELIVERY" && !additionalRoles.includes("DELIVERY") && (
                    <Link
                      href="/delivery/registro"
                      onClick={handleMobileNav}
                      className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--accent-strong)]"
                    >
                      Quiero repartir
                    </Link>
                  )}
                  {role !== "CUSTOMER" && !additionalRoles.includes("CUSTOMER") && (
                    <Link
                      href="/registro"
                      onClick={handleMobileNav}
                      className="rounded-lg px-4 py-3 text-sm font-medium text-[color:var(--muted)]"
                    >
                      Quiero comprar
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); signOut({ callbackUrl: "/login" }); }}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-left text-red-600 hover:bg-red-50"
                  >
                    Cerrar sesión
                  </button>
                </>
              )}

              {!data?.user && (
                <>
                  <div className="my-2 border-t border-[var(--border)]"></div>
                  <div className="px-4 py-2 text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wide">Mi cuenta</div>
                  <Link
                    href="/login"
                    onClick={handleMobileNav}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--accent-strong)]"
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    href="/registro"
                    onClick={handleMobileNav}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-[var(--accent-strong)]"
                  >
                    Registrarse
                  </Link>
                  <div className="my-2 border-t border-[var(--border)]"></div>
                  <Link
                    href="/vendor/registro"
                    onClick={handleMobileNav}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-[color:var(--muted)]"
                  >
                    Soy vendedor
                  </Link>
                  <Link
                    href="/delivery/registro"
                    onClick={handleMobileNav}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-[color:var(--muted)]"
                  >
                    Soy repartidor
                  </Link>
                </>
              )}
              <div className="my-2 border-t border-[var(--border)]"></div>
              <div className="px-4 py-2 flex items-center gap-3">
                {data?.user && <NotificationBell />}
                <DarkModeToggle />
              </div>
            </nav>
          </div>
  );
}
