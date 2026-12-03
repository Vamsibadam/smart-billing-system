import { useEffect, useState, useRef } from "react";
import {
  Search, X, FileText, Trash2, Calendar, Sparkles,
  Pencil, Check, CreditCard,
} from "lucide-react";
import MainLayout from "../layouts/MainLayout";

import {
  getBillHistory,
  getBillDetail,
  deleteBill,
  getPaymentMethods,
  updateBillPaymentModes,
} from "../services/billingService";

import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import { createPortal } from "react-dom";

function BillHistory() {
  const [bills, setBills] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Persistent Date Filter
  const [selectedDate, setSelectedDate] = useState(() => {
    return sessionStorage.getItem("bill_history_date") || getTodayDate();
  });

  // Persistent Payment Filter ('all' | 'upi' | 'cash' | 'card' | 'swiggy' | 'zomato')
  const [selectedPaymentFilter, setSelectedPaymentFilter] = useState(() => {
    return sessionStorage.getItem("bill_history_payment_filter") || "all";
  });

  const [selectedBill, setSelectedBill] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showEditPaymentModal, setShowEditPaymentModal] = useState(false);
  const [paymentEdits, setPaymentEdits] = useState([]);
  const [paymentEditLoading, setPaymentEditLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [billToDelete, setBillToDelete] = useState(null);

  const navigate = useNavigate();

  // 1. Initial Fetch using persisted date
  useEffect(() => {
    const initialDate = sessionStorage.getItem("bill_history_date") || getTodayDate();
    fetchBills(initialDate);
  }, []);

  // 2. Guaranteed Scroll Restoration
  useEffect(() => {
    if (!loading && bills.length > 0) {
      const savedScroll = sessionStorage.getItem("bill_history_scroll");
      if (savedScroll !== null && savedScroll !== "0") {
        const targetY = parseInt(savedScroll, 10);
        const timer = setTimeout(() => {
          window.scrollTo({ top: targetY, behavior: "instant" });
          if (containerRef.current) {
            containerRef.current.scrollTop = targetY;
          }
        }, 80);
        return () => clearTimeout(timer);
      }
    }
  }, [loading, bills]);

  // 3. Keep scroll offset fresh in storage
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
      if (scrollPos > 0) {
        sessionStorage.setItem("bill_history_scroll", String(scrollPos));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const data = await getPaymentMethods();
        const sorted = Array.isArray(data)
          ? [...data].sort(
              (a, b) => (a.order ?? 0) - (b.order ?? 0)
            )
          : [];
        setPaymentMethods(sorted);
      } catch (error) {
        console.error("Failed to fetch payment methods:", error);
      }
    };

    fetchPaymentMethods();
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const fetchBills = async (date = "") => {
    try {
      setLoading(true);
      const data = await getBillHistory(date);
      setBills(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilter = () => {
    sessionStorage.setItem("bill_history_date", selectedDate);
    sessionStorage.setItem("bill_history_scroll", "0");
    fetchBills(selectedDate);
  };

  const handleNavigateInvoice = (billId) => {
    const currentY = window.scrollY || document.documentElement.scrollTop || 0;
    sessionStorage.setItem("bill_history_scroll", String(currentY));
    sessionStorage.setItem("bill_history_date", selectedDate);
    sessionStorage.setItem("bill_history_payment_filter", selectedPaymentFilter);
    navigate(`/invoice/${billId}`);
  };

  const handlePaymentFilterChange = (filterId) => {
    setSelectedPaymentFilter(filterId);
    sessionStorage.setItem("bill_history_payment_filter", filterId);
  };

  const handleDelete = async () => {
    if (!billToDelete || deleteLoading) return;

    try {
      setDeleteLoading(true);
      const deletedBillNumber = billToDelete.bill_number;
      await deleteBill(billToDelete.id);

      if (selectedBill?.id === billToDelete.id) {
        setSelectedBill(null);
      }

      await fetchBills(selectedDate);
      setShowDeleteModal(false);
      setBillToDelete(null);
      setNotice({
        type: "success",
        message: `Bill ${deletedBillNumber} deleted successfully. Inventory has been restored.`,
      });
    } catch (error) {
      console.error("Failed to delete bill:", error);
      setNotice({
        type: "error",
        message:
          error.response?.data?.error ||
          "Unable to delete bill. Please try again.",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const openPaymentEditor = (bill) => {
    const payments = Array.isArray(bill?.payments) ? bill.payments : [];

    if (!payments.length) {
      setNotice({
        type: "error",
        message: "Payment details are unavailable for this bill.",
      });
      return;
    }

    setPaymentEdits(payments.map((payment) => payment.method || ""));
    setShowEditPaymentModal(true);
  };

  const handleSavePaymentModes = async () => {
    if (!selectedBill || paymentEditLoading) return;

    try {
      setPaymentEditLoading(true);
      const response = await updateBillPaymentModes(
        selectedBill.id,
        paymentEdits
      );

      const updatedPayments = response?.payments || selectedBill.payments;
      const updatedBill = {
        ...selectedBill,
        payments: updatedPayments,
        payment_method:
          updatedPayments.length === 1
            ? updatedPayments[0].method
            : "split",
        payment_display:
          updatedPayments.length === 1
            ? updatedPayments[0].method
            : `Split (${updatedPayments.map((payment) => payment.method).join(" + ")})`,
      };

      setSelectedBill(updatedBill);
      setBills((previous) =>
        previous.map((bill) =>
          bill.id === updatedBill.id
            ? {
                ...bill,
                payment_method: updatedBill.payment_method,
                payment_display: updatedBill.payment_display,
                payments: updatedPayments,
              }
            : bill
        )
      );

      setShowEditPaymentModal(false);
      setNotice({
        type: "success",
        message: `Payment mode updated for ${selectedBill.bill_number}.`,
      });
    } catch (error) {
      console.error("Failed to update payment modes:", error);
      setNotice({
        type: "error",
        message:
          error.response?.data?.error ||
          "Unable to update payment mode. Please try again.",
      });
    } finally {
      setPaymentEditLoading(false);
    }
  };

  // Payment Filter Tabs definition
  const paymentTabs = [
    { id: "all", label: "All Bills" },
    ...paymentMethods.map((method) => ({
      id: method.name,
      label: method.name,
    })),
    { id: "split", label: "Split" },
  ];

  // Multi-facet filtering: Search query + Payment channel
  const filteredBills = bills.filter((bill) => {
    const matchesSearch = bill.bill_number
      .toLowerCase()
      .includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedPaymentFilter === "all") return true;

    const paymentStr = (bill.payment_display || "").toLowerCase();

    if (selectedPaymentFilter === "split") {
      return paymentStr.includes("split");
    }

    return paymentStr.includes(selectedPaymentFilter.toLowerCase());
  });
  const getPaymentLabel = (bill) => {
    if (bill?.payment_display) return bill.payment_display;
    if (bill?.payment_method) return bill.payment_method;

    const payments = Array.isArray(bill?.payments) ? bill.payments : [];

    if (payments.length === 1) return payments[0].method;
    if (payments.length > 1) return "Split";

    return "—";
  };
  const handleSelectBill = async (bill) => {
    setSelectedBill(bill);

    try {
      const response = await getBillDetail(bill.id);
      const details = response?.data ?? response;

      setSelectedBill({
        ...bill,
        ...details,
        // Preserve payment information from the history record
        // if the detail response does not provide it.
        payment_display:
          details?.payment_display || bill.payment_display,
        payments:
          details?.payments?.length
            ? details.payments
            : bill.payments || [],
      });
    } catch (error) {
      console.error("Failed to load bill details:", error);
      setSelectedBill(bill);
    }
  };
  if (loading) {
    return (
      <MainLayout>
        <Loader text="Loading bills..." />
      </MainLayout>
    );
  }




  return (
    <MainLayout>
      <div ref={containerRef} className="w-full pb-36 lg:pb-8">
        {notice && (
          <div
            role="status"
            className={`fixed top-4 right-4 z-[1200] max-w-[calc(100vw-2rem)] sm:max-w-md rounded-2xl px-4 py-3 shadow-xl border text-sm font-semibold ${
              notice.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {notice.message}
          </div>
        )}

        {/* PAGE HEADER */}
        <div className="relative z-10 px-4 pt-2 sm:px-6 sm:pt-4 mb-3 sm:mb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-800">
              Bill History
            </h1>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-orange-50 text-orange-600 border border-orange-200/60">
              <Sparkles size={10} /> {filteredBills.length} Bills
            </span>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-0.5">
            View, filter by payment method, and manage billing records
          </p>
        </div>

        {/* PAYMENT METHOD FILTERS */}
        <div className="px-3 sm:px-6 mb-3 sm:mb-4">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 -mx-1 px-1">
            {paymentTabs.map((tab) => {
              const isSelected = selectedPaymentFilter === tab.id;

              const count = bills.filter((bill) => {
                if (tab.id === "all") return true;

                const paymentStr = getPaymentLabel(bill).toLowerCase();

                if (tab.id === "split") {
                  return paymentStr.includes("split");
                }

                return paymentStr.includes(tab.id.toLowerCase());
              }).length;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handlePaymentFilterChange(tab.id)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all active:scale-95 cursor-pointer shadow-xs ${isSelected
                      ? "bg-gradient-to-r from-orange-500 to-indigo-600 text-white shadow-md shadow-indigo-900/20"
                      : "bg-white text-slate-700 border border-slate-200/90 hover:bg-slate-50"
                    }`}
                >
                  <span>{tab.label}</span>

                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isSelected
                        ? "bg-white/25 text-white"
                        : "bg-slate-100 text-slate-500"
                      }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN CONTAINER */}
        <div
          className="
          bg-white/85 backdrop-blur-md
          border border-slate-200/80
          rounded-2xl sm:rounded-[28px]
          p-3.5 sm:p-6 shadow-xs
          relative z-10 mx-3 sm:mx-6
        "
        >

          {/* SEARCH AND DATE FILTER */}
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 mb-4 sm:mb-6 items-stretch sm:items-center">

            <div className="relative flex-1 min-w-[200px]">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 sm:pl-4 pointer-events-none text-slate-400">
                <Search size={16} className="sm:w-[18px] sm:h-[18px]" />
              </div>

              <input
                type="text"
                placeholder="Search Bill No..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="
                w-full bg-slate-50/70 border border-slate-200/90
                text-slate-800 rounded-xl sm:rounded-2xl
                p-2.5 sm:p-3.5 pl-10 sm:pl-11 pr-8 sm:pr-4
                text-xs sm:text-sm font-semibold
                placeholder:text-slate-400 outline-none
                focus:bg-white focus:border-indigo-400 transition-all
              "
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  sessionStorage.setItem("bill_history_date", e.target.value);
                }}
                className="
                flex-1 sm:flex-none bg-slate-50/70
                border border-slate-200/90 text-slate-800
                rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5
                text-xs sm:text-sm font-semibold outline-none
                focus:bg-white focus:border-indigo-400 transition-all
              "
              />

              <button
                type="button"
                onClick={handleDateFilter}
                className="
                bg-gradient-to-r from-orange-500 to-indigo-600
                text-white px-4 sm:px-6 py-2.5 sm:py-3.5
                rounded-xl sm:rounded-2xl text-xs sm:text-sm
                font-black tracking-wide shadow-xs hover:opacity-95
                active:scale-95 transition-all cursor-pointer shrink-0
              "
              >
                Filter
              </button>
            </div>
          </div>

          {/* =====================================================
            MOBILE BILL HISTORY - EXPANDABLE CARDS
        ====================================================== */}
          <div className="block sm:hidden space-y-3">

            {filteredBills.map((bill) => {
              const isExpanded = selectedBill?.id === bill.id;
              const paymentLabel = getPaymentLabel(
                isExpanded ? selectedBill : bill
              );

              return (
                <div
                  key={bill.id}
                  className={`bg-white rounded-2xl border overflow-hidden transition-all ${isExpanded
                      ? "border-indigo-300 shadow-md shadow-indigo-100/50"
                      : "border-slate-200/80 shadow-sm"
                    }`}
                >

                  {/* BILL CARD HEADER */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isExpanded) {
                        setSelectedBill(null);
                      } else {
                        handleSelectBill(bill);
                      }
                    }}
                    className="w-full text-left p-4 active:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">

                          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                            {paymentLabel}
                          </span>

                          <span className="text-[10px] font-mono font-semibold text-slate-400">
                            #{bill.id}
                          </span>
                        </div>

                        <h3 className="text-sm font-black text-slate-800 mt-2 truncate">
                          {bill.bill_number}
                        </h3>

                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1.5">
                          <Calendar size={12} />
                          <span>
                            {new Date(bill.created_at).toLocaleString([], {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">
                          Total
                        </p>

                        <p className="text-lg font-black text-slate-900 mt-0.5">
                          ₹{bill.total_amount}
                        </p>

                        <div className="flex justify-end mt-2">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-300 ease-in-out ${isExpanded
                              ? "bg-indigo-100 text-indigo-600 rotate-180"
                              : "bg-slate-100 text-slate-500"
                            }`}>
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="m6 9 6 6 6-6" />
                            </svg>
                          </span>
                        </div>
                      </div>

                    </div>
                  </button>


                  {/* EXPANDED BILL PREVIEW */}
                  <div
                    className={`
    grid transition-[grid-template-rows,opacity]
    duration-300 ease-in-out
    ${isExpanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                      }
  `}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="border-t border-slate-100">

                        {/* PREVIEW LABEL */}
                        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
                          <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                            Bill Details
                          </h4>

                          <span className="text-[10px] font-semibold text-indigo-500">
                            Preview
                          </span>
                        </div>

                        {/* PAYMENT DETAILS */}
                        <div className="mx-4 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">

                          <div className="flex justify-between items-center gap-3">
                            <span className="text-[11px] text-slate-400 font-semibold">
                              Payment Method
                            </span>

                            <span className="text-xs font-bold text-slate-700 text-right">
                              {getPaymentLabel(selectedBill)}
                            </span>
                          </div>

                          {Array.isArray(selectedBill?.payments) &&
                            selectedBill.payments.length > 1 && (
                              <div className="pt-2 border-t border-slate-200 space-y-2">
                                {selectedBill.payments.map((payment, index) => (
                                  <div
                                    key={index}
                                    className="flex justify-between items-center text-xs"
                                  >
                                    <span className="font-semibold text-slate-500 capitalize">
                                      {payment.method}
                                    </span>

                                    <span className="font-bold text-slate-700">
                                      ₹{payment.amount}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                        </div>

                        {/* PURCHASED ITEMS */}
                        <div className="p-4">
                          <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-3">
                            Purchased Items
                          </h4>

                          <div className="space-y-3">
                            {Array.isArray(selectedBill?.items) &&
                              selectedBill.items.length > 0 ? (
                              selectedBill.items.map((item, index) => (
                                <div
                                  key={item.id || index}
                                  className="flex justify-between items-start gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-700 break-words">
                                      {item.product_name}
                                    </p>

                                    <p className="text-[11px] text-slate-400 mt-1">
                                      {item.quantity} × ₹{item.unit_price}
                                    </p>
                                  </div>

                                  <span className="shrink-0 text-sm font-bold text-slate-800">
                                    ₹{item.subtotal}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-slate-400 text-center py-4">
                                No item details available.
                              </p>
                            )}
                          </div>
                        </div>

                        {/* GRAND TOTAL */}
                        <div className="mx-4 mb-4 p-4 rounded-xl bg-slate-900 text-white">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Grand Total
                            </span>

                            <span className="text-xl font-black">
                              ₹{selectedBill?.total_amount}
                            </span>
                          </div>
                        </div>

                        {/* MOBILE ACTION BUTTONS */}
                        <div className="px-4 pb-4 grid grid-cols-2 gap-2">

                          <button
                            type="button"
                            onClick={() => handleNavigateInvoice(bill.id)}
                            className="
            col-span-2 flex items-center justify-center gap-2
            bg-indigo-600 text-white py-3 rounded-xl
            text-xs font-black shadow-sm
            active:scale-[0.98] transition-all
          "
                          >
                            <FileText size={15} />
                            View Full Invoice
                          </button>

                          <button
                            type="button"
                            onClick={() => openPaymentEditor(selectedBill)}
                            className="flex items-center justify-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-100 py-3 rounded-xl text-xs font-bold"
                          >
                            <Pencil size={14} />
                            Edit Payment
                          </button>

                          <a
                            href={`${import.meta.env.VITE_API_URL}/billing/history/${bill.id}/pdf/`}
                            target="_blank"
                            rel="noreferrer"
                            className="
            flex items-center justify-center gap-1.5
            bg-emerald-50 text-emerald-700
            border border-emerald-100 py-3 rounded-xl
            text-xs font-bold
          "
                          >
                            <FileText size={14} />
                            Download PDF
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setBillToDelete(bill);
                              setShowDeleteModal(true);
                            }}
                            className="
            flex items-center justify-center gap-1.5
            bg-rose-50 text-rose-600
            border border-rose-100 py-3 rounded-xl
            text-xs font-bold
          "
                          >
                            <Trash2 size={14} />
                            Delete Bill
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>

                </div>
              );
            })}

            {filteredBills.length === 0 && (
              <div className="py-14 text-center text-xs font-semibold text-slate-400 bg-white/70 rounded-2xl border border-dashed border-slate-200">
                No bills found matching your filter.
              </div>
            )}
          </div>

          {/* =====================================================
            DESKTOP TABLE + RIGHT-SIDE PREVIEW
        ====================================================== */}
          <div className="hidden sm:grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] gap-5 items-start">

            {/* LEFT - BILL TABLE */}
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full text-sm border-separate border-spacing-y-2">
                <thead className="text-slate-400 font-bold text-[11px] tracking-wider uppercase">
                  <tr>
                    <th className="pb-1 text-left pl-4 w-52">Bill No</th>
                    <th className="pb-1 text-left w-28">Amount</th>
                    <th className="pb-1 text-left w-28">Payment</th>
                    <th className="pb-1 text-left">Date</th>
                    <th className="pb-1 text-right pr-4 w-36">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredBills.map((bill) => (
                    <tr
                      key={bill.id}
                      onClick={() => handleSelectBill(bill)}
                      className={`group cursor-pointer transition-all duration-150 ${selectedBill?.id === bill.id
                          ? "bg-indigo-50 ring-1 ring-inset ring-indigo-200"
                          : "hover:bg-slate-50/60"
                        }`}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-700 rounded-l-xl">
                        {bill.bill_number}
                      </td>

                      <td className="py-3 px-2 font-bold text-slate-800">
                        ₹{bill.total_amount}
                      </td>

                      <td className="py-3 px-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border bg-slate-50 text-slate-500 border-slate-200/60">
                          {getPaymentLabel(bill)}
                        </span>
                      </td>

                      <td className="py-3 px-2 font-medium text-slate-400 whitespace-nowrap">
                        {new Date(bill.created_at).toLocaleString()}
                      </td>

                      <td className="py-3 px-3 text-right rounded-r-xl font-semibold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNavigateInvoice(bill.id);
                          }}
                          className="
                          text-indigo-600 bg-indigo-50
                          px-3.5 py-2.5 rounded-xl
                          hover:bg-indigo-200 hover:text-indigo-900
                          transition-all mr-1 cursor-pointer
                        "
                        >
                          View
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBillToDelete(bill);
                            setShowDeleteModal(true);
                          }}
                          className="
                          text-red-500 px-3 py-2.5 rounded-xl
                          hover:bg-red-100 transition-all cursor-pointer
                        "
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredBills.length === 0 && (
                <div className="py-14 text-center text-xs font-semibold text-slate-400 bg-white/70 rounded-2xl border border-dashed border-slate-200">
                  No bills found matching your filter.
                </div>
              )}
            </div>

            {/* RIGHT - BILL PREVIEW */}
            <aside className="min-w-0 w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden lg:sticky lg:top-4">

              {selectedBill ? (
                <>
                  {/* PREVIEW HEADER */}
                  <div className="p-5 border-b border-slate-100 bg-slate-50/70">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">
                          Bill Preview
                        </p>

                        <h2 className="text-lg font-black text-slate-800 break-words">
                          {selectedBill.bill_number}
                        </h2>

                        <p className="text-xs text-slate-400 mt-1">
                          {selectedBill.created_at
                            ? new Date(selectedBill.created_at).toLocaleString()
                            : ""}
                        </p>
                      </div>

                      <span className="shrink-0 text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                        #{selectedBill.id}
                      </span>
                    </div>
                  </div>

                  {/* PAYMENT INFORMATION */}
                  <div className="px-5 py-4 border-b border-slate-100">
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs font-semibold text-slate-400">
                        Payment Method
                      </span>

                      <span className="text-xs font-bold text-slate-700 text-right capitalize">
                        {getPaymentLabel(selectedBill)}
                      </span>
                    </div>

                    {Array.isArray(selectedBill.payments) &&
                      selectedBill.payments.length > 1 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                          {selectedBill.payments.map((payment, index) => (
                            <div
                              key={index}
                              className="flex justify-between text-xs"
                            >
                              <span className="font-semibold text-slate-500 capitalize">
                                {payment.method}
                              </span>

                              <span className="font-bold text-slate-700">
                                ₹{payment.amount}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                  </div>

                  {/* PURCHASED ITEMS */}
                  <div className="p-5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
                      Purchased Items
                    </h3>

                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {Array.isArray(selectedBill.items) &&
                        selectedBill.items.length > 0 ? (
                        selectedBill.items.map((item, index) => (
                          <div
                            key={item.id || index}
                            className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 last:border-0"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-700 break-words">
                                {item.product_name}
                              </p>

                              <p className="text-[11px] text-slate-400 mt-1">
                                {item.quantity} × ₹{item.unit_price}
                              </p>
                            </div>

                            <p className="shrink-0 text-sm font-bold text-slate-800">
                              ₹{item.subtotal}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 text-center py-6">
                          No item details available.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* GRAND TOTAL */}
                  <div className="mx-5 mb-5 p-4 rounded-xl bg-slate-900 text-white">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Grand Total
                      </span>

                      <span className="text-xl font-black">
                        ₹{selectedBill.total_amount}
                      </span>
                    </div>
                  </div>

                  {/* PREVIEW ACTIONS */}
                  <div className="px-5 pb-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openPaymentEditor(selectedBill)}
                      className="w-full flex items-center justify-center gap-2 bg-amber-50 text-amber-700 border border-amber-100 px-3 py-3 rounded-xl text-xs font-bold hover:bg-amber-100 transition"
                    >
                      <Pencil size={14} />
                      Edit Payment Mode
                    </button>
                    <a
                      href={`${import.meta.env.VITE_API_URL}/billing/history/${selectedBill.id}/pdf/`}
                      target="_blank"
                      rel="noreferrer"
                      className="
                      flex-1 text-center bg-indigo-600 text-white
                      px-3 py-3 rounded-xl text-xs font-bold
                      shadow-sm hover:bg-indigo-700 transition
                    "
                    >
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <FileText size={14} />
                        Download PDF
                      </span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        window.open(
                          `${import.meta.env.VITE_API_URL}/billing/history/${selectedBill.id}/pdf/`,
                          "_blank"
                        )
                      }
                      className="
                      flex-1 bg-emerald-600 text-white
                      px-3 py-3 rounded-xl text-xs font-bold
                      shadow-sm hover:bg-emerald-700 transition
                    "
                    >
                      Print
                    </button>
                  </div>
                </>
              ) : (
                <div className="min-h-[420px] flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
                    <FileText size={28} className="text-indigo-400" />
                  </div>

                  <h3 className="text-sm font-black text-slate-700">
                    No Bill Selected
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 max-w-[220px] leading-relaxed">
                    Select a bill from the table to view its complete details here.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>

      {/* EDIT PAYMENT MODE MODAL */}
      {showEditPaymentModal &&
        selectedBill &&
        createPortal(
          <div className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4">
            <div className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-3xl border border-slate-200 shadow-2xl p-5 sm:p-7">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
                    Restricted bill edit
                  </p>
                  <h2 className="text-lg font-black text-slate-800 mt-1">
                    Edit Payment Mode
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {selectedBill.bill_number}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <CreditCard size={19} />
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-800 font-semibold">
                Only payment methods can be changed. Payment amounts, products,
                quantities and bill total will remain unchanged.
              </div>

              <div className="mt-4 space-y-3 max-h-[45vh] overflow-y-auto">
                {(selectedBill.payments || []).map((payment, index) => (
                  <div
                    key={payment.id || index}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <label className="text-xs font-bold text-slate-600">
                        {`Payment ${index + 1}`}
                      </label>
                      <span className="text-sm font-black text-slate-800">
                        ₹{payment.amount}
                      </span>
                    </div>
                    <select
                      value={paymentEdits[index] || ""}
                      onChange={(event) =>
                        setPaymentEdits((previous) =>
                          previous.map((method, methodIndex) =>
                            methodIndex === index
                              ? event.target.value
                              : method
                          )
                        )
                      }
                      disabled={paymentEditLoading}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-400"
                    >
                      <option value="" disabled>
                        Select payment method
                      </option>
                      {paymentMethods.map((method) => (
                        <option key={method.id || method.name} value={method.name}>
                          {method.name}
                        </option>
                      ))}
                      {!paymentMethods.some(
                        (method) => method.name === paymentEdits[index]
                      ) && paymentEdits[index] && (
                        <option value={paymentEdits[index]}>
                          {paymentEdits[index]}
                        </option>
                      )}
                    </select>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditPaymentModal(false)}
                  disabled={paymentEditLoading}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-bold disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePaymentModes}
                  disabled={
                    paymentEditLoading ||
                    paymentEdits.length !== (selectedBill.payments || []).length ||
                    paymentEdits.some((method) => !method)
                  }
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {paymentEditLoading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* DELETE BILL CONFIRMATION MODAL */}
      {showDeleteModal &&
        billToDelete &&
        createPortal(
          <div className="fixed inset-0 z-[999] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4">
            <div className="w-full max-w-md bg-white rounded-t-[32px] sm:rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-7 animate-[slideUp_0.25s_ease-out] sm:animate-none">

              <div className="flex justify-center mb-4 sm:mb-5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-red-100 flex items-center justify-center">
                  <span className="text-2xl sm:text-3xl">🗑️</span>
                </div>
              </div>

              <h2 className="text-lg sm:text-xl font-black text-center text-slate-800">
                Delete Bill?
              </h2>

              <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-center text-slate-500 leading-relaxed">
                Are you sure you want to delete
                <br />
                <span className="font-bold text-slate-800">
                  {billToDelete.bill_number}
                </span>
                ?
              </p>

              <div className="mt-2 text-center text-xs text-red-500 font-semibold">
                Inventory will be restored automatically.
              </div>

              <div className="flex gap-2.5 sm:gap-3 mt-6 sm:mt-8">
                <button
                  type="button"
                  onClick={() => {
                    if (deleteLoading) return;
                    setShowDeleteModal(false);
                    setBillToDelete(null);
                  }}
                  disabled={deleteLoading}
                  className="
                  flex-1 py-3 rounded-xl border border-slate-200
                  bg-white text-slate-600 text-xs sm:text-sm
                  font-bold hover:bg-slate-50 transition
                  cursor-pointer disabled:opacity-50
                "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="
                  flex-1 py-3 rounded-xl
                  bg-gradient-to-r from-red-500 to-red-600
                  text-white text-xs sm:text-sm font-bold
                  transition-all duration-200 cursor-pointer
                  disabled:opacity-70 flex items-center justify-center gap-2
                "
                >
                  {deleteLoading ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    "Delete Bill"
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </MainLayout>
  );

}

export default BillHistory;