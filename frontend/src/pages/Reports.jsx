import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { useReportsState } from "../context/ReportsStateContext";

import {
  Calendar,
  DollarSign,
  Receipt,
  CreditCard,
  Search,
  X,
  TrendingUp,
  Package,
  Layers,
  FileSpreadsheet,
  FileText,
  Download,
  ArrowUpRight,
  ChevronRight,
  Sparkles,
  Bookmark,
  Check,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";

import {
  getRangeReport,
  getProductSalesReport,
  getCategorySalesReport,
  getCategoryShortcuts,
  createCategoryShortcut,
  updateCategoryShortcut,
  deleteCategoryShortcut,
  getProductCategories,
} from "../services/reportsService";

import { getProducts } from "../services/productService";

function Reports() {
  const [reportState, setReportState] = useReportsState();

  const update = (key, value) => {
    setReportState((prev) => ({
      ...prev,
      [key]: typeof value === "function" ? value(prev[key]) : value,
    }));
  };

  const {
    activeTab, startDate, endDate, report,
    productStartDate, productEndDate, productSearch,
    selectedProduct, productReport, showAllProducts,
    categoryStartDate, categoryEndDate, selectedCategoryIds,
    categoryReport, shortcutName, editingShortcutId,
  } = reportState;

  const setActiveTab = (v) => update("activeTab", v);
  const setStartDate = (v) => update("startDate", v);
  const setEndDate = (v) => update("endDate", v);
  const setReport = (v) => update("report", v);
  const setProductStartDate = (v) => update("productStartDate", v);
  const setProductEndDate = (v) => update("productEndDate", v);
  const setProductSearch = (v) => update("productSearch", v);
  const setSelectedProduct = (v) => update("selectedProduct", v);
  const setProductReport = (v) => update("productReport", v);
  const setShowAllProducts = (v) => update("showAllProducts", v);
  const setCategoryStartDate = (v) => update("categoryStartDate", v);
  const setCategoryEndDate = (v) => update("categoryEndDate", v);
  const setSelectedCategoryIds = (v) => update("selectedCategoryIds", v);
  const setCategoryReport = (v) => update("categoryReport", v);
  const setShortcutName = (v) => update("shortcutName", v);
  const setEditingShortcutId = (v) => update("editingShortcutId", v);

  const [generalLoading, setGeneralLoading] = useState(false);
  const [productLoading, setProductLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [shortcuts, setShortcuts] = useState([]);

  // Popup state for Saved Category Shortcuts
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productData, categoryData, shortcutData] = await Promise.all([
          getProducts(),
          getProductCategories(),
          getCategoryShortcuts(),
        ]);
        setProducts(productData || []);
        setCategories(categoryData || []);
        setShortcuts(shortcutData || []);
      } catch (error) {
        console.error("Failed to load Reports data:", error);
      }
    };
    loadData();
  }, []);

  /* =========================================================
      PRODUCT FILTERING
  ========================================================== */
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  /* =========================================================
      GENERAL SALES REPORT
  ========================================================== */
  const generateReport = async () => {
    try {
      if (!startDate || !endDate) {
        alert("Select both dates");
        return;
      }

      if (startDate > endDate) {
        alert("Start date cannot be after end date");
        return;
      }

      setGeneralLoading(true);
      const data = await getRangeReport(startDate, endDate);

      setReport(data);
    } catch (error) {
      console.error("Sales report error:", error);
      alert(error.response?.data?.error || "Failed to load report");
    } finally {
      setGeneralLoading(false);
    }
  };

  /* =========================================================
      PRODUCT SALES REPORT
  ========================================================== */
  const generateProductReport = async () => {
    try {
      if (!selectedProduct) {
        alert("Select a product");
        return;
      }

      if (!productStartDate || !productEndDate) {
        alert("Select both dates");
        return;
      }

      if (productStartDate > productEndDate) {
        alert("Start date cannot be after end date");
        return;
      }

      setProductLoading(true);
      const data = await getProductSalesReport(
        selectedProduct.id,
        productStartDate,
        productEndDate
      );

      setProductReport(data);
    } catch (error) {
      console.error("Product report error:", error);
      alert(
        error.response?.data?.error || "Failed to generate product report"
      );
    } finally {
      setProductLoading(false);
    }
  };

  /* =========================================================
      CATEGORY SALES REPORT
  ========================================================== */
  const generateCategoryReport = async () => {
    try {
      if (!categoryStartDate || !categoryEndDate) {
        alert("Select both dates");
        return;
      }
      if (categoryStartDate > categoryEndDate) {
        alert("Start date cannot be after end date");
        return;
      }
      if (!selectedCategoryIds.length) {
        alert("Select at least one category");
        return;
      }

      setCategoryLoading(true);
      const data = await getCategorySalesReport(
        selectedCategoryIds,
        categoryStartDate,
        categoryEndDate
      );
      setCategoryReport(data);
    } catch (error) {
      console.error("Category report error:", error);
      alert(error.response?.data?.error || "Failed to generate category report");
    } finally {
      setCategoryLoading(false);
    }
  };

  const toggleCategory = (id) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const saveCategoryShortcut = async () => {
    if (!shortcutName.trim()) {
      alert("Enter a shortcut name");
      return;
    }
    if (!selectedCategoryIds.length) {
      alert("Select at least one category first");
      return;
    }

    const payload = {
      name: shortcutName.trim(),
      category_ids: selectedCategoryIds,
    };

    try {
      if (editingShortcutId) {
        await updateCategoryShortcut(editingShortcutId, payload);
      } else {
        await createCategoryShortcut(payload);
      }
      const data = await getCategoryShortcuts();
      setShortcuts(data || []);
      setShortcutName("");
      setEditingShortcutId(null);
    } catch (error) {
      console.error("Shortcut save error:", error);
      alert(error.response?.data?.error || "Failed to save shortcut");
    }
  };

  const loadCategoryShortcut = (shortcut) => {
    setSelectedCategoryIds(
      (shortcut.categories || []).map((category) => category.id)
    );
    setShortcutName(shortcut.name);
    setEditingShortcutId(shortcut.id);
    setCategoryReport(null);
    setShowShortcutsModal(false);
  };

  const removeCategoryShortcut = async (id) => {
    if (!window.confirm("Delete this shortcut?")) return;
    try {
      await deleteCategoryShortcut(id);
      setShortcuts((prev) => prev.filter((item) => item.id !== id));
      if (editingShortcutId === id) {
        setEditingShortcutId(null);
        setShortcutName("");
      }
    } catch (error) {
      console.error("Shortcut delete error:", error);
      alert(error.response?.data?.error || "Failed to delete shortcut");
    }
  };

  /* =========================================================
      TABS CONFIGURATION
  ========================================================== */
  const reportTabs = [
    {
      id: "general",
      label: "General Sales",
      shortLabel: "General",
      icon: TrendingUp,
    },
    {
      id: "product",
      label: "Product Sales",
      shortLabel: "Product",
      icon: Package,
    },
    {
      id: "category",
      label: "Category Sales",
      shortLabel: "Category",
      icon: Layers,
    },
  ];

  const activeIndex = Math.max(
    0,
    reportTabs.findIndex((t) => t.id === activeTab)
  );

  // Sorted category rows for the Category Sales Table
  const sortedCategoryRows = [...(categoryReport?.categories || [])].sort(
    (a, b) => Number(b.total_sales || 0) - Number(a.total_sales || 0)
  );
  const categoryGrandTotal = Number(categoryReport?.total_sales || 0);

  return (
    <MainLayout>
      <style>{`
        @keyframes smoothFadeUp {
          from {
            opacity: 0;
            transform: translate3d(0, 10px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .tab-panel-anim {
          animation: smoothFadeUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity;
        }
        .dock-slider {
          transition: transform 0.34s cubic-bezier(0.32, 0.72, 0, 1);
          will-change: transform;
        }
      `}</style>

      <div className="relative min-h-screen pb-36 lg:pb-12">
        {/* Ambient Backgrounds */}
        <div className="fixed top-0 right-0 w-[28rem] h-[28rem] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="fixed bottom-10 left-0 w-[24rem] h-[24rem] bg-orange-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="w-full px-3.5 sm:px-6 pt-2 sm:pt-5 space-y-4 sm:space-y-5">
          {/* =========================================================
              PAGE HEADER & TOP-RIGHT ACTION BUTTONS
          ========================================================== */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-0.5 sm:px-2">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-800">
                  Reports
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-orange-50 text-orange-600 border border-orange-200/60">
                  <Sparkles size={10} /> Live
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-400 mt-0.5">
                Sales analytics, product volume, and category metrics
              </p>
            </div>

            {/* Top-Right Contextual Actions */}
            <div className="flex items-center gap-2">
              {/* Category Tab: Top-Right Saved Shortcuts Popup Trigger */}
              {activeTab === "category" && (
                <button
                  type="button"
                  onClick={() => setShowShortcutsModal(true)}
                  className="tab-panel-anim inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-md shadow-slate-900/15 active:scale-95 transition-all cursor-pointer"
                >
                  <Bookmark size={14} className="text-orange-400" />
                  <span>Saved Shortcuts</span>
                  {shortcuts.length > 0 && (
                    <span className="px-4 py-2 rounded-md bg-white/15 text-[10px] font-black text-white">
                      {shortcuts.length}
                    </span>
                  )}
                </button>
              )}

              {/* General Tab: Export Buttons */}
              {activeTab === "general" && report && (
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 tab-panel-anim">
                  <a
                    href={`${import.meta.env.VITE_API_URL}/reports/export/csv/?start_date=${startDate}&end_date=${endDate}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-2.5 bg-white/90 backdrop-blur-md border border-slate-200/80 text-slate-700 hover:text-slate-900 hover:bg-white rounded-xl sm:rounded-2xl text-xs font-black shadow-2xs transition-all active:scale-95"
                  >
                    <Download size={13} className="text-slate-400" />
                    <span>CSV</span>
                  </a>

                  <a
                    href={`${import.meta.env.VITE_API_URL}/reports/export/excel/?start_date=${startDate}&end_date=${endDate}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-2.5 bg-white/90 backdrop-blur-md border border-slate-200/80 text-slate-700 hover:text-slate-900 hover:bg-white rounded-xl sm:rounded-2xl text-xs font-black shadow-2xs transition-all active:scale-95"
                  >
                    <FileSpreadsheet size={13} className="text-emerald-500" />
                    <span>Excel</span>
                  </a>

                  <a
                    href={`${import.meta.env.VITE_API_URL}/reports/export/pdf/?start_date=${startDate}&end_date=${endDate}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl sm:rounded-2xl text-xs font-black shadow-sm shadow-rose-500/20 transition-all active:scale-95"
                  >
                    <FileText size={13} />
                    <span>PDF</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* =========================================================
              FLOATING SEGMENTED NAVIGATION DOCK
          ========================================================== */}
          <div className="relative grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1.5 backdrop-blur-md border border-white/70 shadow-2xs max-w-2xl">
            <div
              style={{
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
              className="dock-slider pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc(33.333%-4px)] rounded-xl bg-white shadow-sm"
            />

            {reportTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-black transition-colors duration-200 cursor-pointer ${
                    isSelected
                      ? "text-slate-900"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Icon
                    size={16}
                    className={`transition-colors duration-200 ${
                      isSelected ? "text-orange-500" : "text-slate-400"
                    }`}
                  />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* =========================================================
              TAB 1: GENERAL SALES
          ========================================================== */}
          {activeTab === "general" && (
            <div key="general" className="tab-panel-anim space-y-4 sm:space-y-6">
              <div className="rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 items-end">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={generateReport}
                    disabled={generalLoading}
                    className="w-full h-11 sm:h-[50px] bg-gradient-to-r from-orange-500 to-indigo-600 text-white rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black tracking-wide shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-50"
                  >
                    {generalLoading ? "Generating..." : "Generate Report"}
                  </button>
                </div>
              </div>

              {report && (
                <div className="tab-panel-anim space-y-4 sm:space-y-6">
                  {/* Metric KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                    <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs">
                      <div className="flex justify-between items-center gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                            Revenue
                          </p>
                          <h2 className="text-base sm:text-2xl font-black text-slate-800 mt-0.5 truncate">
                            ₹{report.total_sales}
                          </h2>
                        </div>
                        <div className="shrink-0 p-2 sm:p-3 bg-orange-50 text-orange-600 rounded-xl">
                          <DollarSign size={16} className="sm:w-5 sm:h-5" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs">
                      <div className="flex justify-between items-center gap-2">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                            Transactions
                          </p>
                          <h2 className="text-base sm:text-2xl font-black text-slate-800 mt-0.5">
                            {report.transactions}
                          </h2>
                        </div>
                        <div className="shrink-0 p-2 sm:p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                          <Receipt size={16} className="sm:w-5 sm:h-5" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs">
                      <div className="flex justify-between items-center gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                            Avg Ticket
                          </p>
                          <h2 className="text-base sm:text-2xl font-black text-slate-800 mt-0.5 truncate">
                            ₹{report.average_bill}
                          </h2>
                        </div>
                        <div className="shrink-0 p-2 sm:p-3 bg-orange-50 text-orange-500 rounded-xl">
                          <Calendar size={16} className="sm:w-5 sm:h-5" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs">
                      <div className="flex justify-between items-center gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                            Top Channel
                          </p>
                          <h2 className="text-base sm:text-2xl font-black text-slate-800 capitalize mt-0.5 truncate">
                            {report?.most_used_payment?.payment_method || "—"}
                          </h2>
                        </div>
                        <div className="shrink-0 p-2 sm:p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                          <CreditCard size={16} className="sm:w-5 sm:h-5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Summary + Top Products */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl sm:rounded-[28px] p-4 sm:p-6 shadow-2xs">
                      <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <CreditCard
                            size={16}
                            className="sm:w-[18px] sm:h-[18px]"
                          />
                        </div>
                        <div>
                          <h2 className="text-sm sm:text-lg font-black text-slate-800">
                            Payment Breakdown
                          </h2>
                          <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold">
                            Revenue by payment method
                          </p>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {Object.entries(report.payment_summary || {}).map(
                          ([key, value]) => (
                            <div
                              key={key}
                              className="flex justify-between items-center py-2.5 sm:py-3.5 text-xs sm:text-sm"
                            >
                              <span className="capitalize font-bold text-slate-600">
                                {key}
                              </span>
                              <span className="font-black text-slate-800">
                                ₹{value}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    <div className="relative overflow-hidden bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl sm:rounded-[28px] p-4 sm:p-6 shadow-2xs">
                      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-orange-500 to-indigo-600 text-white flex items-center justify-center shadow-xs">
                            <span className="text-xs sm:text-sm font-black">
                              #
                            </span>
                          </div>
                          <div className="min-w-0">
                            <h2 className="text-sm sm:text-lg font-black text-slate-800">
                              Top Products
                            </h2>
                            <p className="text-[10px] sm:text-xs font-semibold text-slate-400 truncate">
                              Best-selling items in this range
                            </p>
                          </div>
                        </div>

                        {report.top_products?.length > 5 && (
                          <button
                            type="button"
                            onClick={() => setShowAllProducts(true)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-indigo-50 text-indigo-600 text-[10px] sm:text-xs font-black active:scale-95 transition cursor-pointer"
                          >
                            <span>Show All</span>
                            <ChevronRight size={12} />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5 sm:space-y-2">
                        {report.top_products
                          ?.filter((p) => Number(p.quantity_sold) > 0)
                          .slice(0, 5)
                          .map((product, index) => (
                            <div
                              key={product.product_id || index}
                              className="flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-xl bg-slate-50/80 border border-slate-100"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`shrink-0 w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center text-[10px] font-black ${
                                    index === 0
                                      ? "bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-xs"
                                      : index === 1
                                      ? "bg-indigo-100 text-indigo-700"
                                      : "bg-slate-200/80 text-slate-600"
                                  }`}
                                >
                                  {index + 1}
                                </span>

                                <span className="min-w-0 truncate text-xs sm:text-sm font-bold text-slate-700">
                                  {product.product__name}
                                </span>
                              </div>

                              <div className="shrink-0 text-right">
                                <span className="text-xs sm:text-base font-black text-slate-800">
                                  {product.quantity_sold}
                                </span>
                                <span className="block text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase">
                                  sold
                                </span>
                              </div>
                            </div>
                          ))}

                        {(!report.top_products ||
                          report.top_products.filter(
                            (p) => Number(p.quantity_sold) > 0
                          ).length === 0) && (
                          <div className="py-8 text-center text-xs text-slate-400">
                            No products sold in this date range.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Transaction Registry */}
                  <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl sm:rounded-[28px] p-4 sm:p-6 shadow-2xs">
                    <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Receipt size={16} className="sm:w-[18px] sm:h-[18px]" />
                      </div>
                      <div>
                        <h2 className="text-sm sm:text-lg font-black text-slate-800">
                          Transaction Details
                        </h2>
                        <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold">
                          Detailed billing transactions
                        </p>
                      </div>
                    </div>

                    <div className="block sm:hidden space-y-2">
                      {report.details?.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-800">
                              {item.bill_number}
                            </span>
                            <span className="text-sm font-black text-slate-900">
                              ₹{item.amount}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                              {item.payment_display}
                            </span>
                            <div className="flex items-center gap-2">
                              <span>
                                {new Date(item.created_at).toLocaleDateString()}
                              </span>
                              <button
                                type="button"
                                onClick={() => navigate(`/invoice/${item.id}`)}
                                className="inline-flex items-center gap-0.5 text-indigo-600 font-black text-xs active:scale-95"
                              >
                                View <ArrowUpRight size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {(!report.details || report.details.length === 0) && (
                        <div className="py-8 text-center text-xs text-slate-400">
                          No transactions recorded.
                        </div>
                      )}
                    </div>

                    <div className="hidden sm:block overflow-x-auto max-w-full">
                      <table className="w-full text-sm border-separate border-spacing-y-2 min-w-[700px]">
                        <thead className="text-slate-400 font-bold text-[11px] tracking-wider uppercase">
                          <tr>
                            <th className="pb-1 text-left pl-4 w-44">Bill No</th>
                            <th className="pb-1 text-left w-32">Amount</th>
                            <th className="pb-1 text-left w-32">Payment</th>
                            <th className="pb-1 text-left">Date</th>
                            <th className="pb-1 text-right pr-4 w-28">Invoice</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {report.details?.map((item) => (
                            <tr
                              key={item.id}
                              className="group hover:bg-slate-50/70 transition-all duration-150"
                            >
                              <td className="py-3.5 px-4 font-bold text-slate-700 rounded-l-2xl">
                                {item.bill_number}
                              </td>
                              <td className="py-3.5 px-2 font-black text-slate-900">
                                ₹{item.amount}
                              </td>
                              <td className="py-3.5 px-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border bg-white text-slate-600 border-slate-200">
                                  {item.payment_display}
                                </span>
                              </td>
                              <td className="py-3.5 px-2 font-medium text-slate-400">
                                {new Date(item.created_at).toLocaleString()}
                              </td>
                              <td className="py-3.5 px-4 text-right rounded-r-2xl font-semibold">
                                <button
                                  type="button"
                                  onClick={() => navigate(`/invoice/${item.id}`)}
                                  className="inline-flex items-center gap-1 text-indigo-600 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 hover:scale-105 transition-all text-xs font-black cursor-pointer"
                                >
                                  <span>View</span>
                                  <ArrowUpRight size={13} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =========================================================
              TAB 2: PRODUCT SALES
          ========================================================== */}
          {activeTab === "product" && (
            <div key="product" className="tab-panel-anim space-y-4 sm:space-y-6">
              <div className="rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end">
                  <div className="relative">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                      Search Product
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Type product name..."
                        value={
                          selectedProduct ? selectedProduct.name : productSearch
                        }
                        onChange={(e) => {
                          setProductSearch(e.target.value);
                          setSelectedProduct(null);
                        }}
                        className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl pl-9 sm:pl-10 pr-8 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                      />
                      <Search
                        size={15}
                        className="absolute left-3.5 top-3.5 sm:top-4 text-slate-400 pointer-events-none"
                      />
                      {selectedProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProduct(null);
                            setProductSearch("");
                          }}
                          className="absolute right-3 top-3 sm:top-3.5 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    {!selectedProduct && productSearch.trim() !== "" && (
                      <div className="tab-panel-anim absolute left-0 right-0 top-full mt-2 z-50 bg-white border border-slate-200/90 rounded-2xl shadow-2xl max-h-56 overflow-y-auto divide-y divide-slate-100">
                        {filteredProducts.length > 0 ? (
                          filteredProducts.map((product) => (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => {
                                setSelectedProduct(product);
                                setProductSearch("");
                              }}
                              className="w-full text-left px-4 py-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition cursor-pointer"
                            >
                              {product.name}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3.5 text-xs font-semibold text-slate-400">
                            No products found
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={productStartDate}
                      onChange={(e) => setProductStartDate(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={productEndDate}
                      onChange={(e) => setProductEndDate(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={generateProductReport}
                    disabled={productLoading || !selectedProduct}
                    className="w-full h-11 sm:h-[50px] bg-gradient-to-r from-orange-500 to-indigo-600 text-white rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black tracking-wide shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-50"
                  >
                    {productLoading ? "Generating..." : "Generate Report"}
                  </button>
                </div>
              </div>

              {productReport && (
                <div className="tab-panel-anim relative overflow-hidden rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs">
                  <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                        <Package size={11} /> Product Report
                      </div>
                      <h2 className="text-xl sm:text-3xl font-black text-slate-800 break-words mt-1">
                        {productReport.product_name}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-slate-400">
                        {productReport.start_date || productStartDate}
                        {" → "}
                        {productReport.end_date || productEndDate}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-2xl bg-gradient-to-br from-orange-500 to-indigo-600 text-white p-4 sm:px-7 sm:py-5 min-w-[170px] text-center shadow-lg shadow-indigo-500/20">
                      <p className="text-[10px] font-black uppercase tracking-wider text-white/80">
                        Total Sold
                      </p>
                      <p className="text-3xl sm:text-4xl font-black mt-0.5 tracking-tight">
                        {productReport.total_quantity_sold}
                      </p>
                      <p className="text-[10px] sm:text-[11px] font-bold text-white/75 uppercase tracking-widest">
                        units
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =========================================================
              TAB 3: CATEGORY SALES (USER-FRIENDLY SPLIT WORKSPACE)
          ========================================================== */}
          {activeTab === "category" && (
            <div
              key="category"
              className="tab-panel-anim grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start"
            >
              {/* LEFT SIDEBAR FILTER PANEL (4 Columns on Desktop) */}
              <div className="lg:col-span-4 rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal size={15} className="text-indigo-600" />
                    <h2 className="text-sm sm:text-base font-black text-slate-800">
                      Filter Categories
                    </h2>
                  </div>
                  {editingShortcutId && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600">
                      Preset Loaded
                    </span>
                  )}
                </div>

                {/* Date Inputs */}
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1 pl-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={categoryStartDate}
                      onChange={(e) => setCategoryStartDate(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1 pl-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={categoryEndDate}
                      onChange={(e) => setCategoryEndDate(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                {/* Category Selection Chips */}
                <div>
                  <div className="flex items-center justify-between mb-2 pl-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Categories ({selectedCategoryIds.length}/
                      {categories.length})
                    </span>
                    {categories.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCategoryIds(
                            selectedCategoryIds.length === categories.length
                              ? []
                              : categories.map((c) => c.id)
                          )
                        }
                        className="text-[11px] font-black text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        {selectedCategoryIds.length === categories.length
                          ? "Clear"
                          : "Select All"}
                      </button>
                    )}
                  </div>

                  {categories.length ? (
                    <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-1 scrollbar-none">
                      {categories.map((category) => {
                        const isChecked = selectedCategoryIds.includes(
                          category.id
                        );
                        return (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() => toggleCategory(category.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold transition-all active:scale-95 cursor-pointer ${
                              isChecked
                                ? "bg-slate-900 border-slate-800 text-white shadow-xs"
                                : "bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-white hover:border-slate-300"
                            }`}
                          >
                            {isChecked && (
                              <Check
                                size={12}
                                strokeWidth={3}
                                className="text-orange-400"
                              />
                            )}
                            <span>{category.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 py-3">
                      No product categories found.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={generateCategoryReport}
                  disabled={categoryLoading}
                  className="w-full h-11 sm:h-12 bg-gradient-to-r from-orange-500 to-indigo-600 text-white rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black tracking-wide shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                >
                  {categoryLoading ? "Generating..." : "View Category Sales"}
                </button>
              </div>

              {/* RIGHT RESULTS CANVAS (8 Columns on Desktop) */}
              <div className="lg:col-span-8 w-full">
                {categoryReport ? (
                  <div className="tab-panel-anim rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs space-y-5">
                    {/* Result Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                      <div>
                        <h2 className="text-lg sm:text-xl font-black text-slate-800">
                          Category Sales Summary
                        </h2>
                        <p className="text-xs font-medium text-slate-400 mt-0.5">
                          Showing {sortedCategoryRows.length} selected{" "}
                          {sortedCategoryRows.length === 1
                            ? "category"
                            : "categories"}
                        </p>
                      </div>

                      <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">
                        <Calendar size={13} className="text-slate-400" />
                        {categoryReport.start_date || categoryStartDate} →{" "}
                        {categoryReport.end_date || categoryEndDate}
                      </span>
                    </div>

                    {/* Two Clean KPI Tiles */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-orange-50/70 border border-orange-100 p-4">
                        <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-orange-600">
                          Total Revenue
                        </p>
                        <p className="text-xl sm:text-3xl font-black text-slate-900 mt-1">
                          ₹{categoryReport.total_sales ?? 0}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-4">
                        <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-indigo-600">
                          Units Sold
                        </p>
                        <p className="text-xl sm:text-3xl font-black text-slate-900 mt-1">
                          {categoryReport.total_quantity ?? 0}
                        </p>
                      </div>
                    </div>

                    {/* Clean Ranked Category Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200/80">
                            <th className="py-3 pl-2 w-12">#</th>
                            <th className="py-3">Category</th>
                            <th className="py-3 hidden sm:table-cell w-40">
                              Share
                            </th>
                            <th className="py-3 text-right w-24">Units</th>
                            <th className="py-3 pr-2 text-right w-28">
                              Revenue
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sortedCategoryRows.map((item, idx) => {
                            const salesVal = Number(item.total_sales || 0);
                            const sharePct =
                              categoryGrandTotal > 0
                                ? Math.round(
                                    (salesVal / categoryGrandTotal) * 100
                                  )
                                : 0;

                            return (
                              <tr
                                key={item.category_id}
                                className="hover:bg-slate-50/90 transition-colors"
                              >
                                <td className="py-3.5 pl-2">
                                  <span
                                    className={`w-6 h-6 rounded-lg text-[11px] font-black inline-flex items-center justify-center ${
                                      idx === 0
                                        ? "bg-gradient-to-br from-orange-500 to-indigo-600 text-white"
                                        : "bg-slate-100 text-slate-600"
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>

                                <td className="py-3.5">
                                  <p className="font-black text-slate-800">
                                    {item.category_name}
                                  </p>
                                  <p className="sm:hidden text-[10px] font-bold text-indigo-600 mt-0.5">
                                    {sharePct}% of total
                                  </p>
                                </td>

                                <td className="py-3.5 pr-4 hidden sm:table-cell">
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                                      <div
                                        style={{ width: `${sharePct}%` }}
                                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-indigo-600"
                                      />
                                    </div>
                                    <span className="text-xs font-bold text-slate-500 w-8 text-right">
                                      {sharePct}%
                                    </span>
                                  </div>
                                </td>

                                <td className="py-3.5 text-right font-bold text-slate-600">
                                  {item.total_quantity}
                                </td>

                                <td className="py-3.5 pr-2 text-right font-black text-slate-900">
                                  ₹{item.total_sales}
                                </td>
                              </tr>
                            );
                          })}

                          {sortedCategoryRows.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-10 text-center text-xs font-semibold text-slate-400"
                              >
                                No sales found for the selected categories and
                                dates.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  /* Helpful Empty State Before Generating */
                  <div className="rounded-2xl sm:rounded-[28px] bg-white/70 backdrop-blur-md border border-dashed border-slate-300 p-8 sm:p-14 text-center flex flex-col items-center justify-center">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                      <Layers size={22} />
                    </div>
                    <h3 className="text-base font-black text-slate-800">
                      Ready to Compare Categories
                    </h3>
                    <p className="text-xs font-medium text-slate-400 max-w-sm mt-1">
                      Pick a date range and select categories on the left—or
                      apply a preset from{" "}
                      <button
                        type="button"
                        onClick={() => setShowShortcutsModal(true)}
                        className="text-indigo-600 font-black underline cursor-pointer"
                      >
                        Saved Shortcuts
                      </button>{" "}
                      in the top-right corner.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            SAVED CATEGORY SHORTCUTS POPUP MODAL (Portaled to body)
        ========================================================== */}
        {showShortcutsModal &&
          createPortal(
            <div
              className="fixed inset-0 z-[100000] h-[100dvh] w-screen bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
              onClick={() => setShowShortcutsModal(false)}
            >
              <div
                className="tab-panel-anim relative w-full max-w-lg bg-white border border-slate-200 rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Bookmark size={17} />
                    </div>
                    <div>
                      <h2 className="text-base font-black text-slate-800">
                        Saved Category Shortcuts
                      </h2>
                      <p className="text-[11px] font-medium text-slate-400">
                        Tap a preset to apply or save your current selection
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowShortcutsModal(false)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                {/* Save Current Selection Form */}
                <div className="p-4 sm:p-5 bg-slate-50/80 border-b border-slate-100 space-y-2.5 shrink-0">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Save Current Selection ({selectedCategoryIds.length}{" "}
                    categories selected)
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shortcutName}
                      onChange={(e) => setShortcutName(e.target.value)}
                      placeholder="Enter shortcut name (e.g. Snacks)"
                      className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={saveCategoryShortcut}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-indigo-600 text-white text-xs font-black shadow-xs hover:opacity-95 active:scale-95 transition cursor-pointer shrink-0"
                    >
                      {editingShortcutId ? "Update" : "Save"}
                    </button>
                    {editingShortcutId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingShortcutId(null);
                          setShortcutName("");
                        }}
                        className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Saved Shortcuts List */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2">
                  {shortcuts.length > 0 ? (
                    shortcuts.map((shortcut) => {
                      const isLoaded = editingShortcutId === shortcut.id;
                      return (
                        <div
                          key={shortcut.id}
                          className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all ${
                            isLoaded
                              ? "bg-indigo-50/70 border-indigo-300"
                              : "bg-white border-slate-200/80 hover:border-slate-300"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => loadCategoryShortcut(shortcut)}
                            className="flex-1 text-left min-w-0 cursor-pointer"
                          >
                            <p className="text-sm font-black text-slate-800 truncate">
                              {shortcut.name}
                            </p>
                            <p className="text-[11px] font-medium text-slate-400 truncate mt-0.5">
                              {(shortcut.categories || [])
                                .map((c) => c.name)
                                .join(", ") || "No categories"}
                            </p>
                          </button>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => loadCategoryShortcut(shortcut)}
                              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-black hover:bg-slate-800 active:scale-95 transition cursor-pointer"
                            >
                              Apply
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCategoryShortcut(shortcut.id)}
                              aria-label="Delete shortcut"
                              className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-xs font-semibold text-slate-400">
                      No saved shortcuts yet. Select categories and save one
                      above.
                    </div>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}

        {/* =========================================================
            ALL SOLD PRODUCTS MODAL (Portaled to body)
        ========================================================== */}
        {showAllProducts &&
          createPortal(
            <div
              className="fixed inset-0 z-[100000] h-[100dvh] w-screen bg-slate-950/70 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6"
              onClick={() => setShowAllProducts(false)}
            >
              <div
                className="tab-panel-anim relative w-full max-w-2xl max-h-[85dvh] sm:max-h-[calc(100dvh-48px)] bg-[#0F172A] border border-white/10 rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative shrink-0 px-4 sm:px-6 py-4 border-b border-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-orange-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm">
                        #
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-xl font-black text-white truncate">
                          All Sold Products
                        </h2>
                        <p className="text-[10px] sm:text-xs font-medium text-slate-400 mt-0.5 truncate">
                          {startDate} → {endDate}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAllProducts(false)}
                      aria-label="Close"
                      className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer flex items-center justify-center text-base sm:text-lg"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="relative flex-1 overflow-y-auto px-3.5 sm:px-6 py-3 sm:py-5 space-y-2">
                  {report?.top_products
                    ?.filter((p) => Number(p.quantity_sold) > 0)
                    .map((product, index) => (
                      <div
                        key={product.product_id || index}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.045] border border-white/[0.07]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-[10px] font-black bg-white/10 text-slate-300">
                            {index + 1}
                          </span>
                          <p className="text-xs sm:text-sm font-bold text-slate-200 truncate">
                            {product.product__name}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-xs sm:text-sm font-black text-white">
                            {product.quantity_sold}
                          </p>
                          <p className="text-[8px] sm:text-[9px] uppercase font-bold text-slate-500">
                            units
                          </p>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="relative shrink-0 px-4 py-3 border-t border-white/10 bg-slate-950/40 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAllProducts(false)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-indigo-600 text-white text-xs font-black shadow-md transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
    </MainLayout>
  );
}

export default Reports;