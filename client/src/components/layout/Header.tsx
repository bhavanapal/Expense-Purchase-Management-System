import { Bell, Menu, UserCircle } from "lucide-react";
import { useAuthStore } from "../../stores/auth.store";

interface Props {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: Props) {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu />
        </button>

        <div>
          <p className="text-sm font-semibold text-slate-800">
            Welcome back, {user?.name || "User"}
          </p>
          <p className="text-xs text-slate-500">
            Manage your business finances
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={32} className="text-blue-600" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold">
              {user?.name || "Administrator"}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role || "User"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}