import Link from "next/link";
import type { NavContext } from "@/components/layout/navTypes";

export function NavDesktopLinks(props: NavContext) {
  const { data, role, pathname, isActive, isVendor, isDelivery, isAdmin, vendorMenuOpen, setVendorMenuOpen, menuRef, navigateTo } = props;
  return (
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/promociones"
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isActive("/promociones")
                  ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  : "text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
              }`}
            >
              Promociones
            </Link>
            <Link
              href="/tiendas"
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isActive("/tiendas")
                  ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  : "text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
              }`}
            >
              Tiendas
            </Link>
            <Link
              href="/carrito"
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                isActive("/carrito")
                  ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  : "text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
              }`}
            >
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Carrito
            </Link>
            
            {data?.user && !isVendor && role !== "ADMIN" && (
              <Link
                href="/mis-pedidos"
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                  isActive("/mis-pedidos")
                    ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                    : "text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                }`}
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Mis pedidos
              </Link>
            )}

            {data?.user && role !== "ADMIN" && (
              <Link
                href="/mensajes"
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                  isActive("/mensajes")
                    ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                    : "text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                }`}
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z" />
                </svg>
                Mensajes
              </Link>
            )}
            
            {data?.user && (
              <Link
                href="/perfil"
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                  isActive("/perfil")
                    ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                    : "text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                }`}
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Mi perfil
              </Link>
            )}
            
            {!data?.user && (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-[color:var(--muted)] hover:bg-[var(--surface)] hover:text-[color:var(--text)]"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
                >
                  Registrarse
                </Link>
              </div>
            )}
            
            {isAdmin ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setVendorMenuOpen(!vendorMenuOpen)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                    pathname.startsWith("/admin")
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--accent-soft)] text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-white"
                  }`}
                >
                  <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Admin
                  <svg aria-hidden="true" className={`h-4 w-4 transition-transform ${vendorMenuOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {vendorMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] py-2 shadow-lg z-[55] max-h-[75vh] overflow-y-auto">
                      <div className="px-4 py-2 border-b border-[var(--border)] sticky top-0 bg-[var(--card-bg)]">
                        <div className="text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wide">Administración</div>
                      </div>
                      <button
                        onClick={() => navigateTo("/admin")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <div>
                          <div className="font-medium">Dashboard</div>
                          <div className="text-xs text-[color:var(--muted)]">Estadísticas generales</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/envios")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <div>
                          <div className="font-medium">Envíos</div>
                          <div className="text-xs text-[color:var(--muted)]">Supervisión de entregas</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/membresias")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <div>
                          <div className="font-medium">Membresías</div>
                          <div className="text-xs text-[color:var(--muted)]">Gestionar tiendas</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/usuarios")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <div>
                          <div className="font-medium">Usuarios</div>
                          <div className="text-xs text-[color:var(--muted)]">Clientes, vendedores, repartidores</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/pedidos")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <div>
                          <div className="font-medium">Pedidos</div>
                          <div className="text-xs text-[color:var(--muted)]">Todos los pedidos</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/tiendas")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <div>
                          <div className="font-medium">Tiendas</div>
                          <div className="text-xs text-[color:var(--muted)]">Editar datos de tiendas</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/categorias")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        <div>
                          <div className="font-medium">Categorías</div>
                          <div className="text-xs text-[color:var(--muted)]">Clasificaciones de tiendas</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/productos")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <div>
                          <div className="font-medium">Productos</div>
                          <div className="text-xs text-[color:var(--muted)]">Agregar a tiendas</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/combos")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h16" />
                        </svg>
                        <div>
                          <div className="font-medium">Combos</div>
                          <div className="text-xs text-[color:var(--muted)]">Armar combos por tienda</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/mercado-pago")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                        <div>
                          <div className="font-medium">Pagos</div>
                          <div className="text-xs text-[color:var(--muted)]">Configurar métodos de pago</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/cupones")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        <div>
                          <div className="font-medium">Cupones</div>
                          <div className="text-xs text-[color:var(--muted)]">Códigos promocionales</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/admin/promociones")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                        </svg>
                        <div>
                          <div className="font-medium">Promociones</div>
                          <div className="text-xs text-[color:var(--muted)]">Ofertas multi-producto</div>
                        </div>
                      </button>
                    </div>
                )}
              </div>
            ) : isVendor ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setVendorMenuOpen(!vendorMenuOpen)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                    pathname.startsWith("/vendor")
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--accent-soft)] text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-white"
                  }`}
                >
                  <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                  Mi Tienda
                  <svg aria-hidden="true" className={`h-4 w-4 transition-transform ${vendorMenuOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {vendorMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] py-2 shadow-lg z-[55]">
                      <div className="px-4 py-2 border-b border-[var(--border)]">
                        <div className="text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wide">Mi Tienda</div>
                      </div>
                      <button
                        onClick={() => navigateTo("/vendor")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        <div>
                          <div className="font-medium">Dashboard</div>
                          <div className="text-xs text-[color:var(--muted)]">Resumen y estadísticas</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/vendor/mi-tienda")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <div>
                          <div className="font-medium">Editar Tienda</div>
                          <div className="text-xs text-[color:var(--muted)]">Nombre, logo, descripción</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/vendor/membresia")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <div>
                          <div className="font-medium">Membresía</div>
                          <div className="text-xs text-[color:var(--muted)]">Estado y pago</div>
                        </div>
                      </button>
                      <button
                        onClick={() => navigateTo("/vendor/productos")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <div>
                          <div className="font-medium">Mis Productos</div>
                          <div className="text-xs text-[color:var(--muted)]">Agregar, editar, eliminar</div>
                        </div>
                      </button>
                      <div className="border-t border-[var(--border)] mt-2 pt-2">
                      <button
                        onClick={() => navigateTo("/vendor/productos/nuevo")}
                        className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left text-[var(--accent-strong)] hover:bg-[var(--accent-soft)]"
                      >
                        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <div className="font-medium">Nuevo Producto</div>
                      </button>
                      <div className="border-t border-[var(--border)] mt-2 pt-2">
                        <button
                          onClick={() => navigateTo("/vendor/cupones")}
                          className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                        >
                          <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          <div>
                            <div className="font-medium">Cupones</div>
                            <div className="text-xs text-[color:var(--muted)]">Códigos de descuento</div>
                          </div>
                        </button>
                        <button
                          onClick={() => navigateTo("/vendor/recibos")}
                          className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                        >
                          <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                          </svg>
                          <div>
                            <div className="font-medium">Recibos</div>
                            <div className="text-xs text-[color:var(--muted)]">Historial de pagos</div>
                          </div>
                        </button>
                        <button
                          onClick={() => navigateTo("/vendor/promociones")}
                          className="flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-[var(--surface)]"
                        >
                          <svg aria-hidden="true" className="h-5 w-5 text-[color:var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                          </svg>
                          <div>
                            <div className="font-medium">Promociones</div>
                            <div className="text-xs text-[color:var(--muted)]">Ofertas multi-producto</div>
                          </div>
                        </button>
                      </div>
                    </div>
                    </div>
                )}
              </div>
            ) : isDelivery ? (
              <Link
                href="/delivery"
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
                  pathname.startsWith("/delivery")
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--accent-soft)] text-[var(--accent-strong)] hover:bg-[var(--accent)] hover:text-white"
                }`}
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
                Repartidor
              </Link>
            ) : null}
          </nav>
  );
}
