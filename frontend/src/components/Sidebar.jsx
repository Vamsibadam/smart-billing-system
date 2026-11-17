import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LogOut,
  LayoutDashboard,
  Package,
  Boxes,
  Receipt,
  FileText,
  History,
  Settings,
  UtensilsCrossed,
  Megaphone,
  X,
  User,
} from "lucide-react";

function Sidebar({ onNavigate, isMobileTray }) {
  const location = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const username = localStorage.getItem("username") || "Operator_01";

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, color: "text-blue-600 bg-blue-500/10" },
    { name: "Billing", path: "/billing", icon: Receipt, color: "text-orange-600 bg-orange-500/10" },
    { name: "Bill History", path: "/bill-history", icon: History, color: "text-amber-600 bg-amber-500/10" },
    { name: "Products", path: "/products", icon: Package, color: "text-indigo-600 bg-indigo-500/10" },
    { name: "Ingredients", path: "/ingredients", icon: UtensilsCrossed, color: "text-emerald-600 bg-emerald-500/10" },
    { name: "Inventory", path: "/inventory", icon: Boxes, color: "text-teal-600 bg-teal-500/10" },
    { name: "Engagement", path: "/engagement", icon: Megaphone, color: "text-pink-600 bg-pink-500/10" },
    { name: "Reports", path: "/reports", icon: FileText, color: "text-violet-600 bg-violet-500/10" },
    { name: "Settings", path: "/settings", icon: Settings, color: "text-slate-700 bg-slate-500/10" },
  ];

  /* =========================================================
      MOBILE / PHONE VIEW: LUMINOUS CRYSTAL GLASS DRAWER
  ========================================================== */
  if (isMobileTray) {
    return (
      <div
        className="
          relative
          w-full
          max-w-2xl
          mx-auto
          rounded-t-[32px]
          bg-white/75
          backdrop-blur-2xl
          border-t border-x border-white/90
          px-4 sm:px-6
          pt-2.5
          pb-5
          shadow-[0_-20px_50px_-10px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,1)]
          flex flex-col gap-3.5
          text-slate-800
          overflow-hidden
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Soft Warm-Cool Refraction Mesh */}
        <div className="pointer-events-none absolute -top-20 -right-10 h-44 w-44 rounded-full bg-gradient-to-br from-orange-400/25 to-amber-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-gradient-to-tr from-indigo-500/20 to-sky-400/20 blur-3xl" />

        {/* Pull Handle & Close Header */}
        <div className="relative z-10 flex items-center justify-between pt-0.5">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">
            Quick Menu
          </span>
          <div
            onClick={onNavigate}
            className="w-10 h-1.5 rounded-full bg-slate-400/40 hover:bg-slate-400/70 transition-colors cursor-pointer"
          />
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close menu"
            className="w-7 h-7 rounded-full bg-white/80 hover:bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-slate-500 hover:text-slate-900 active:scale-90 transition-all cursor-pointer"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        {/* Translucent Glass Tile Grid */}
        <div className="relative z-10 grid grid-cols-3 sm:grid-cols-4 landscape:grid-cols-5 gap-2.5 max-h-[58vh] landscape:max-h-[50vh] overflow-y-auto py-0.5 scrollbar-none">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={onNavigate}
                className={`group flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl border transition-all duration-200 active:scale-95 text-center ${
                  isActive
                    ? "bg-slate-900 border-slate-800 text-white shadow-[0_10px_22px_-6px_rgba(15,23,42,0.4)]"
                    : "bg-white/65 hover:bg-white/95 border-white/80 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] text-slate-700"
                }`}
              >
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mb-1.5 transition-transform duration-200 group-hover:scale-105 ${
                    isActive
                      ? "bg-gradient-to-tr from-orange-500 to-indigo-500 text-white shadow-sm"
                      : item.color
                  }`}
                >
                  <Icon
                    className="w-4 h-4 sm:w-5 sm:h-5"
                    strokeWidth={isActive ? 2.4 : 2.1}
                  />
                </div>
                <span
                  className={`text-[10.5px] sm:text-xs font-extrabold tracking-tight line-clamp-1 ${
                    isActive ? "text-white" : "text-slate-700"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Glass Operator & Logout Pill */}
        <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl bg-white/70 backdrop-blur-md border border-white/90 p-2 pl-3 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <User size={14} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 leading-none">
                  Signed In
                </span>
              </div>
              <p className="text-xs font-black text-slate-800 truncate mt-0.5">
                {username}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-black shadow-sm shadow-rose-500/20 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <span>Logout</span>
            <LogOut size={13} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    );
  }

  /* =========================================================
      ADAPTIVE DESKTOP & TABLET SIDEBAR (100% UNTOUCHED)
  ========================================================== */
  return (
    <aside
      className="
        h-screen
        p-2 sm:p-3 lg:p-4
        flex
        relative
        overflow-hidden
        bg-transparent
        select-none
        shrink-0
      "
    >
      <div
        className="
          w-56 md:w-60 lg:w-68 xl:w-72
          h-full
          bg-gradient-to-b from-slate-900 via-[#0F172A] to-slate-900
          rounded-2xl md:rounded-[28px] lg:rounded-[32px]
          border border-slate-800/80
          shadow-[0_4px_25px_-5px_rgba(0,0,0,0.3),0_16px_40px_-15px_rgba(0,0,0,0.5)]
          flex flex-col justify-between
          p-3 md:p-4 lg:p-5
          relative
          z-10
          overflow-hidden
        "
      >
        {/* Ambient Effects */}
        <div
          className="
            absolute
            bottom-[-10px]
            left-[-10px]
            w-32 md:w-36
            h-32 md:h-36
            bg-gradient-to-tr from-orange-500/10 via-amber-500/5 to-transparent
            rounded-full
            blur-2xl
            pointer-events-none
          "
        />

        <div
          className="
            absolute
            top-0
            right-0
            w-24 md:w-28
            h-24 md:h-28
            bg-gradient-to-bl from-indigo-500/10 to-transparent
            rounded-full
            blur-xl
            pointer-events-none
          "
        />

        {/* Top Branding Section */}
        <div className="relative z-10 shrink-0">
          <div
            className="
              px-2.5 md:px-3 lg:px-4
              py-3 md:py-4 lg:py-5
              mb-3 md:mb-4 lg:mb-6
              flex items-center gap-2.5 md:gap-3 lg:gap-4
              border-b border-slate-800/40
            "
          >
            <div
              className="
                w-9 h-9 md:w-10 md:h-10 lg:w-11 lg:h-11
                rounded-xl md:rounded-2xl
                bg-gradient-to-tr from-orange-500 to-indigo-500
                flex items-center justify-center
                shadow-md shadow-indigo-900/50
                shrink-0
              "
            >
              <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-white/90 shadow-xs" />
            </div>

            <div className="min-w-0">
              <h2 className="text-base md:text-lg font-black tracking-tight text-slate-100 truncate">
                MENU
              </h2>
              <p className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 truncate">
                Operator Panel
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation Menu */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-none space-y-1 md:space-y-1.5 pr-0.5">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => {
                  if (onNavigate) onNavigate();
                }}
                className={`
                  flex items-center gap-2.5 md:gap-3.5 lg:gap-4
                  px-3 md:px-4 lg:px-5
                  py-2.5 md:py-3 lg:py-3.5
                  rounded-xl md:rounded-2xl
                  text-xs md:text-sm font-bold tracking-wide
                  transition-all duration-200
                  group relative
                  ${
                    isActive
                      ? "bg-slate-800/90 text-white border border-slate-700/50 shadow-[0_4px_15px_-3px_rgba(0,0,0,0.2)]"
                      : "text-slate-400 hover:bg-slate-800/30 hover:text-slate-200"
                  }
                `}
              >
                {isActive && (
                  <div className="absolute right-3 md:right-4 w-1.5 h-1.5 bg-indigo-400 rounded-full shadow-[0_0_8px_#818cf8]" />
                )}

                <div
                  className={`transition-all duration-200 group-hover:scale-105 shrink-0 ${
                    isActive
                      ? "text-indigo-400"
                      : "text-slate-500 group-hover:text-orange-400"
                  }`}
                >
                  <Icon className="w-4 h-4 md:w-5 md:h-5 lg:w-[22px] lg:h-[22px]" />
                </div>

                <span className="truncate transition-colors duration-200">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Session / Logout Deck */}
        <div className="relative z-10 shrink-0 pt-3 md:pt-4 mt-2 border-t border-slate-800/40">
          <div
            className="
              p-2.5 md:p-3 lg:p-4
              bg-slate-950/80
              border border-slate-800/60
              rounded-xl md:rounded-2xl
              flex items-center justify-between
              shadow-inner
            "
          >
            <button
              type="button"
              onClick={logout}
              className="
                flex-1
                inline-flex items-center justify-center gap-1.5 md:gap-2
                bg-gradient-to-r from-red-500 to-rose-600
                text-white
                px-2.5 md:px-3 lg:px-4
                py-2 md:py-2.5
                rounded-xl md:rounded-2xl
                text-[11px] md:text-xs font-bold
                shadow-sm shadow-red-500/10
                hover:opacity-95 hover:scale-[1.01] active:scale-95
                transition-all duration-200
                cursor-pointer
                truncate
              "
            >
              <span>Term Session</span>
              <LogOut className="w-3.5 h-3.5 shrink-0" />
            </button>

            <span className="ml-2.5 h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316] shrink-0" />
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;