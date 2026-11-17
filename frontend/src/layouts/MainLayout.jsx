import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  LayoutDashboard,
  Receipt,
  FileText,
  Package,
  Menu,
  RotateCcw,
} from "lucide-react";

const getRouteTabIndex = (pathname) => {
  if (pathname === "/dashboard") return 0;
  if (pathname === "/products") return 1;
  if (pathname === "/billing") return 2;
  if (pathname === "/reports") return 3;
  return 4;
};

function MainLayout({ children }) {
  const [posMode, setPosMode] = useState(
    localStorage.getItem("pos_mode") === "true"
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isShortLandscape, setIsShortLandscape] = useState(false);

  const location = useLocation();
  const scrollContainerRef = useRef(null);

  const targetIndex = mobileMenuOpen ? 4 : getRouteTabIndex(location.pathname);

  // Start slider at the last saved index so CSS transitions smoothly to the new route
  const [visualIndex, setVisualIndex] = useState(() => {
    const saved = sessionStorage.getItem("capsule_tab_idx");
    return saved !== null ? Number(saved) : targetIndex;
  });

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setVisualIndex(targetIndex);
      if (!mobileMenuOpen) {
        sessionStorage.setItem("capsule_tab_idx", String(targetIndex));
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [targetIndex, mobileMenuOpen]);

  // Detect short landscape (phones rotated sideways)
  useEffect(() => {
    const checkOrientation = () => {
      const isLandscape = window.innerWidth > window.innerHeight;
      const isShort = window.innerHeight < 550;
      setIsShortLandscape(isLandscape && isShort);
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  useEffect(() => {
    const handlePosModeChange = () => {
      setPosMode(localStorage.getItem("pos_mode") === "true");
    };

    window.addEventListener("pos-mode-change", handlePosModeChange);
    return () => {
      window.removeEventListener("pos-mode-change", handlePosModeChange);
    };
  }, []);

  const handleContainerScroll = (e) => {
    const scrollTop = e.currentTarget.scrollTop;
    window.dispatchEvent(
      new CustomEvent("layout-scroll", { detail: { scrollTop } })
    );
  };

  const closeMenuSmoothly = () => {
    setIsClosing(true);
    setTimeout(() => {
      setMobileMenuOpen(false);
      setIsClosing(false);
    }, 220);
  };

  const showDesktopSidebar = !posMode && !isShortLandscape;

  return (
    <div className="h-screen w-full overflow-hidden antialiased bg-[#F4F5F8]">
      <style>{`
        @keyframes traySlideUp {
          from { transform: translate3d(0, 100%, 0); opacity: 0.85; }
          to { transform: translate3d(0, 0, 0); opacity: 1; }
        }
        @keyframes traySlideDown {
          from { transform: translate3d(0, 0, 0); opacity: 1; }
          to { transform: translate3d(0, 100%, 0); opacity: 0; }
        }
        @keyframes pageFadeSlide {
          from { opacity: 0.7; transform: translate3d(0, 6px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .tray-open-anim {
          animation: traySlideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity;
        }
        .tray-close-anim {
          animation: traySlideDown 0.22s cubic-bezier(0.4, 0, 1, 1) forwards;
          will-change: transform, opacity;
        }
        .page-enter-anim {
          animation: pageFadeSlide 0.26s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity;
        }
        .capsule-slider {
          transition: transform 0.36s cubic-bezier(0.32, 0.72, 0, 1), background-color 0.28s ease, box-shadow 0.28s ease;
          will-change: transform;
        }
      `}</style>

      {/* =====================================================
          LANDSCAPE PHONE OVERLAY NOTICE
      ====================================================== */}
      {isShortLandscape && (
        <div className="fixed top-2 right-3 z-[9999] bg-slate-900/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold border border-white/15 shadow-lg flex items-center gap-1.5 pointer-events-none">
          <RotateCcw
            size={11}
            className="text-orange-400 animate-spin"
            style={{ animationDuration: "4s" }}
          />
          <span>Portrait recommended</span>
        </div>
      )}

      {/* =====================================================
          DESKTOP & TABLET SIDEBAR
      ====================================================== */}
      {showDesktopSidebar && (
        <aside className="fixed left-0 top-0 z-40 hidden md:block w-64 lg:w-72 xl:w-80 h-screen">
          <Sidebar />
        </aside>
      )}

      {/* =====================================================
          MAIN APPLICATION VIEWPORT
      ====================================================== */}
      <div
        className={`flex h-screen flex-col transition-all duration-200 ${
          showDesktopSidebar ? "md:ml-64 lg:ml-72 xl:ml-80" : "ml-0"
        }`}
      >
        {/* Top Navbar */}
        {showDesktopSidebar && (
          <header className="relative z-30 flex-shrink-0 p-0 lg:px-4 lg:pt-4">
            <Navbar />
          </header>
        )}

        {/* Content Viewport */}
        <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <div
            id="main-scroll-container"
            ref={scrollContainerRef}
            onScroll={handleContainerScroll}
            className={`relative h-full w-full overflow-x-hidden overflow-y-auto scrollbar-none ${
              posMode ? "bg-white" : "bg-[#F4F5F8]"
            }`}
          >
            <div
              key={location.pathname}
              className={`page-enter-anim relative z-10 w-full min-w-0 ${
                isShortLandscape ? "pb-16" : "pb-24 md:pb-6"
              } ${posMode ? "p-2 sm:p-4" : "p-0"}`}
            >
              {children}
            </div>
          </div>
        </main>

        {/* =====================================================
            COMPACT FLOATING CAPSULE WITH PERSISTENT SLIDING PILL
        ====================================================== */}
        {!posMode && (
          <div
            className={`${
              showDesktopSidebar ? "md:hidden" : "flex"
            } fixed bottom-3 inset-x-0 z-40 px-4 flex justify-center pointer-events-none`}
          >
            <nav
              className={`
                pointer-events-auto
                relative
                grid grid-cols-5 items-center
                w-full max-w-[340px]
                ${isShortLandscape ? "h-[46px] p-1" : "h-[56px] p-1.5"}
                rounded-full
                bg-slate-900/85
                backdrop-blur-2xl
                border border-white/15
                shadow-[0_14px_34px_-6px_rgba(15,23,42,0.5),inset_0_1px_0_rgba(255,255,255,0.18)]
              `}
            >
              {/* Gliding Spring Indicator Pill */}
              <div
                style={{
                  transform: `translate3d(${visualIndex * 100}%, 0, 0)`,
                }}
                className={`
                  capsule-slider
                  pointer-events-none
                  absolute
                  ${
                    isShortLandscape
                      ? "inset-y-1 left-1 w-[calc(20%-1.6px)]"
                      : "inset-y-1.5 left-1.5 w-[calc(20%-2.4px)]"
                  }
                  rounded-full
                  ${
                    visualIndex === 2
                      ? "bg-gradient-to-r from-orange-500 to-indigo-600 shadow-md shadow-orange-500/30"
                      : "bg-white/15"
                  }
                `}
              />

              {/* TAB 1: DASHBOARD */}
              <Link
                to="/dashboard"
                className="relative z-10 flex flex-col items-center justify-center h-full active:scale-90 transition-transform duration-150 cursor-pointer"
              >
                <LayoutDashboard
                  size={isShortLandscape ? 16 : 18}
                  strokeWidth={visualIndex === 0 ? 2.4 : 2}
                  className={`transition-colors duration-200 ${
                    visualIndex === 0 ? "text-orange-400" : "text-slate-400"
                  }`}
                />
                {!isShortLandscape && (
                  <span
                    className={`text-[8.5px] font-bold tracking-tight mt-0.5 leading-none transition-colors duration-200 ${
                      visualIndex === 0 ? "text-white" : "text-slate-400"
                    }`}
                  >
                    Home
                  </span>
                )}
              </Link>

              {/* TAB 2: PRODUCTS */}
              <Link
                to="/products"
                className="relative z-10 flex flex-col items-center justify-center h-full active:scale-90 transition-transform duration-150 cursor-pointer"
              >
                <Package
                  size={isShortLandscape ? 16 : 18}
                  strokeWidth={visualIndex === 1 ? 2.4 : 2}
                  className={`transition-colors duration-200 ${
                    visualIndex === 1 ? "text-orange-400" : "text-slate-400"
                  }`}
                />
                {!isShortLandscape && (
                  <span
                    className={`text-[8.5px] font-bold tracking-tight mt-0.5 leading-none transition-colors duration-200 ${
                      visualIndex === 1 ? "text-white" : "text-slate-400"
                    }`}
                  >
                    Items
                  </span>
                )}
              </Link>

              {/* TAB 3: BILLING (CENTER) */}
              <Link
                to="/billing"
                className="relative z-10 flex flex-col items-center justify-center h-full active:scale-90 transition-transform duration-150 cursor-pointer"
              >
                <Receipt
                  size={isShortLandscape ? 17 : 19}
                  strokeWidth={2.4}
                  className={`transition-colors duration-200 ${
                    visualIndex === 2 ? "text-white" : "text-orange-400"
                  }`}
                />
                {!isShortLandscape && (
                  <span
                    className={`text-[8.5px] font-black tracking-tight mt-0.5 leading-none transition-colors duration-200 ${
                      visualIndex === 2 ? "text-white" : "text-slate-300"
                    }`}
                  >
                    Bill
                  </span>
                )}
              </Link>

              {/* TAB 4: REPORTS */}
              <Link
                to="/reports"
                className="relative z-10 flex flex-col items-center justify-center h-full active:scale-90 transition-transform duration-150 cursor-pointer"
              >
                <FileText
                  size={isShortLandscape ? 16 : 18}
                  strokeWidth={visualIndex === 3 ? 2.4 : 2}
                  className={`transition-colors duration-200 ${
                    visualIndex === 3 ? "text-orange-400" : "text-slate-400"
                  }`}
                />
                {!isShortLandscape && (
                  <span
                    className={`text-[8.5px] font-bold tracking-tight mt-0.5 leading-none transition-colors duration-200 ${
                      visualIndex === 3 ? "text-white" : "text-slate-400"
                    }`}
                  >
                    Reports
                  </span>
                )}
              </Link>

              {/* TAB 5: MENU DRAWER */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="relative z-10 flex flex-col items-center justify-center h-full active:scale-90 transition-transform duration-150 cursor-pointer"
              >
                <Menu
                  size={isShortLandscape ? 16 : 18}
                  strokeWidth={visualIndex === 4 ? 2.4 : 2}
                  className={`transition-colors duration-200 ${
                    visualIndex === 4 ? "text-indigo-400" : "text-slate-400"
                  }`}
                />
                {!isShortLandscape && (
                  <span
                    className={`text-[8.5px] font-bold tracking-tight mt-0.5 leading-none transition-colors duration-200 ${
                      visualIndex === 4 ? "text-white" : "text-slate-400"
                    }`}
                  >
                    Menu
                  </span>
                )}
              </button>
            </nav>
          </div>
        )}
      </div>

      {/* =====================================================
          PORTALED BOTTOM TRAY DRAWER
      ====================================================== */}
      {!posMode &&
        mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100000] flex flex-col justify-end">
            <div
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm cursor-pointer"
              onClick={closeMenuSmoothly}
            />

            <div
              className={`relative z-10 w-full max-h-[92vh] flex flex-col ${
                isClosing ? "tray-close-anim" : "tray-open-anim"
              }`}
            >
              <Sidebar isMobileTray onNavigate={closeMenuSmoothly} />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default MainLayout;