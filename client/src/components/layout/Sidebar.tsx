import {
  LayoutDashboard,
  Receipt,
  ShoppingCart,
  Users,
  ArrowLeftRight,
  LogOut,
  Wallet,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";

interface Props {
  mobileOpen: boolean;
  closeMobile: () => void;
}

const menu = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Expenses", path: "/expenses", icon: Receipt },
  { label: "Purchases", path: "/purchases", icon: ShoppingCart },
  { label: "Vendors", path: "/vendors", icon: Users },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight },
];

export default function Sidebar({
  mobileOpen,
  closeMobile,
}: Props) {
  const logout = useAuthStore((state) => state.logout);

  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={closeMobile}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600 p-2">
              <Wallet size={22} />
            </div>

            <div>
              <h2 className="font-bold">FinTrack</h2>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </div>

          <button onClick={closeMobile} className="lg:hidden">
            <X />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-1">
            {menu.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}