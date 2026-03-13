import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { getAuthUser } from "../../../utils/auth";

const PosLayout = () => {
  type SubmenuKey =
    | "productos"
    | "ventas"
    | "cajas"
    | "compras"
    | "facturacion";
  const { isAdmin, isTrabajador } = useAuth();

  const user = getAuthUser();

  console.log("Usuario autenticado:", user);

  const profileImage =
    !user?.Imagen || user?.Imagen === "default.png"
      ? "https://flowbite.com/docs/images/people/profile-picture-5.jpg"
      : `${import.meta.env.VITE_API_URL_PROFILE}${user?.Imagen}`;

  const [openSubmenus, setOpenSubmenus] = useState<Record<SubmenuKey, boolean>>(
    {
      productos: false,
      ventas: false,
      cajas: false,
      compras: false,
      facturacion: false,
    },
  );

  const toggleSubmenu = (menu: SubmenuKey) => {
    setOpenSubmenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-primary">
      <div className="flex h-screen overflow-hidden">
        <aside className="w-64 bg-primary text-white flex flex-col shrink-0">
          <div className="p-6 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-white/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-white">
                payments
              </span>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">CreditAdmin</h1>
              <p className="text-xs text-white/50 font-medium uppercase tracking-wider mt-1">
                Sales Portal
              </p>
            </div>
          </div>
          {(isAdmin || isTrabajador) && (
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
              <ul className="space-y-2 font-medium">
                <li>
                  <a
                    href="/pos/dashboard"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <span className="material-symbols-outlined">dashboard</span>
                    <span className="text-sm font-medium">Dashboard</span>
                  </a>
                </li>
              </ul>

              <li>
                <button
                  type="button"
                  onClick={() => toggleSubmenu("productos")}
                  className="flex items-center justify-between w-full px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined">
                      inventory_2
                    </span>
                    <span className="text-sm font-medium">Equipos</span>
                  </div>

                  <span
                    className={`material-symbols-outlined text-sm transition-transform ${
                      openSubmenus.productos ? "rotate-180" : ""
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {openSubmenus.productos && (
                  <ul className="mt-1 ml-8 flex flex-col gap-1">
                    <li>
                      <a
                        href="/pos/productos"
                        className="flex items-center gap-3 px-4 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-sm">
                          inventory_2
                        </span>
                        Equipos
                      </a>
                    </li>

                    <li>
                      <a
                        href="/pos/categorias"
                        className="flex items-center gap-3 px-4 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-sm">
                          category
                        </span>
                        Marcas
                      </a>
                    </li>
                  </ul>
                )}
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => toggleSubmenu("ventas")}
                  className="flex items-center justify-between w-full px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined">
                      point_of_sale
                    </span>
                    <span className="text-sm font-medium">Ventas</span>
                  </div>

                  <span
                    className={`material-symbols-outlined text-sm transition-transform ${
                      openSubmenus.ventas ? "rotate-180" : ""
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {openSubmenus.ventas && (
                  <ul className="mt-1 ml-8 flex flex-col gap-1">
                    <li>
                      <a
                        href="/pos/ventas"
                        className="flex items-center gap-3 px-4 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-sm">
                          receipt_long
                        </span>
                        Ventas
                      </a>
                    </li>

                    <li>
                      <a
                        href="/pos/cotizaciones"
                        className="flex items-center gap-3 px-4 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-sm">
                          request_quote
                        </span>
                        Cotizaciones
                      </a>
                    </li>
                  </ul>
                )}
              </li>
              <a
                href="/pos/cajas"
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm"
              >
                <span className="material-symbols-outlined">payments</span>
                <span className="text-sm font-medium">Cajas</span>
              </a>
              <a
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                href="/pos/clientes"
              >
                <span className="material-symbols-outlined">group</span>
                <span className="text-sm font-medium">Customers</span>
              </a>

              <a
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                href="/pos/pedidos"
              >
                <span className="material-symbols-outlined">credit_score</span>
                <span className="text-sm font-medium">Credit Requests</span>
              </a>

              {/*<div className="mt-auto pt-4 border-t border-white/10">
              <a
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                href="#"
              >
                <span className="material-symbols-outlined">settings</span>
                <span className="text-sm font-medium">Settings</span>
              </a>
            </div>*/}
            </nav>
          )}

          <div className="p-4 bg-white/5 m-3 rounded-xl">
            <div className="flex items-center gap-3 mb-3">
              <div
                className="size-8 rounded-full bg-blue-500 overflow-hidden"
                data-alt="Professional user profile avatar"
                style={{
                  backgroundImage: `url(${profileImage})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              ></div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold truncate">
                  {user?.Name || "Nombre de usuario"}
                </p>
                <p className="text-[10px] text-white/40 truncate">
                  {user?.Rol || "Asministrador"}
                </p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full bg-white text-primary text-xs font-bold py-2 rounded-lg hover:bg-white/90 transition-all"
            >
              Logout
            </button>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="h-16 bg-white border-b border-primary/10 flex items-center justify-between px-8 shrink-0">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-primary">
                Active Credit Applications
              </h2>
              <span className="bg-primary/5 text-primary text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">
                Live View
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <span className="material-symbols-outlined text-primary/60 cursor-pointer hover:text-primary">
                  notifications
                </span>
                <span className="absolute top-0 right-0 size-2 bg-red-500 rounded-full border-2 border-white"></span>
              </div>
              <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-opacity">
                <span className="material-symbols-outlined text-sm">add</span>
                New Application
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-background-light">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default PosLayout;
