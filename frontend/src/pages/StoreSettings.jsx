import { useEffect, useState } from "react";
import {
  Store,
  CreditCard,
  Bell,
  Upload,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Phone,
  MapPin,
  FileBadge,
  Save,
  Plus,
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";

import {
  getStoreSettings,
  updateStoreSettings,
} from "../services/settingsService";

import {
  getPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
} from "../services/billingService";

import { registerPushNotifications } from "../services/pushNotificationService";

function StoreSettings() {
  // ============================================================
  // STORE SETTINGS STATE
  // ============================================================
  const [form, setForm] = useState({
    shop_name: "",
    address: "",
    phone: "",
    gst_number: "",
    footer_message: "",
    logo_url: "",
  });

  const [logo, setLogo] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // ============================================================
  // PAYMENT METHODS STATE
  // ============================================================
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [newPaymentMethod, setNewPaymentMethod] = useState("");
  const [paymentMethodLoading, setPaymentMethodLoading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  // ============================================================
  // NOTIFICATION STATE
  // ============================================================
  const [notificationPermission, setNotificationPermission] = useState(
    "Notification" in window ? Notification.permission : "unsupported"
  );
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  // ============================================================
  // ACTIVE TAB & TOAST STATE
  // ============================================================
  const [activeTab, setActiveTab] = useState("store");
  const [toast, setToast] = useState({ show: false, type: "success", text: "" });

  const triggerToast = (type, text) => {
    setToast({ show: true, type, text });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  // ============================================================
  // INITIAL DATA LOAD
  // ============================================================
  useEffect(() => {
    fetchSettings();
    fetchPaymentMethods();

    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await getStoreSettings();
      if (data) setForm(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const data = await getPaymentMethods(true);
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        : [];
      setPaymentMethods(sorted);
    } catch (error) {
      console.error("Failed to fetch payment methods:", error);
    }
  };

  // ============================================================
  // NOTIFICATIONS HANDLER
  // ============================================================
  const handleNotificationToggle = async () => {
    if (notificationLoading) return;

    if (notificationPermission === "unsupported") {
      setNotificationMessage("Notifications are not supported on this browser.");
      return;
    }

    setNotificationLoading(true);
    setNotificationMessage("");

    try {
      const result = await registerPushNotifications(true);

      if (result.success) {
        setNotificationPermission("granted");
        setNotificationMessage("Notifications enabled on this device.");
        triggerToast("success", "Notifications enabled");
      } else {
        const currentPermission =
          "Notification" in window ? Notification.permission : "unsupported";
        setNotificationPermission(currentPermission);

        setNotificationMessage(
          currentPermission === "denied"
            ? "Notifications are blocked. Enable them in browser/device settings."
            : "Unable to enable notifications. Please try again."
        );
      }
    } catch (error) {
      console.error("Notification setup failed:", error);
      setNotificationMessage("Unable to enable notifications.");
    } finally {
      setNotificationLoading(false);
    }
  };

  // ============================================================
  // SAVE STORE SETTINGS
  // ============================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (savingSettings) return;

    try {
      setSavingSettings(true);
      const formData = new FormData();
      formData.append("shop_name", form.shop_name || "");
      formData.append("address", form.address || "");
      formData.append("phone", form.phone || "");
      formData.append("gst_number", form.gst_number || "");
      formData.append("footer_message", form.footer_message || "");

      if (logo) {
        formData.append("logo", logo);
      }

      await updateStoreSettings(formData);
      triggerToast("success", "Store settings saved");
    } catch (error) {
      console.error(error);
      triggerToast("error", "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  // ============================================================
  // PAYMENT METHODS HANDLERS
  // ============================================================
  const handleAddPaymentMethod = async () => {
    const name = newPaymentMethod.trim();
    if (!name || paymentMethodLoading) return;

    setPaymentMethodLoading(true);

    try {
      await createPaymentMethod({
        name,
        is_active: true,
        order: paymentMethods.length + 1,
      });
      setNewPaymentMethod("");
      await fetchPaymentMethods();
      triggerToast("success", `"${name}" added`);
    } catch (error) {
      triggerToast(
        "error",
        error.response?.data?.name?.[0] || "Unable to add payment method."
      );
    } finally {
      setPaymentMethodLoading(false);
    }
  };

  const handlePaymentMethodToggle = async (method) => {
    try {
      await updatePaymentMethod(method.id, {
        is_active: !method.is_active,
      });
      await fetchPaymentMethods();
    } catch (error) {
      console.error("Failed to update payment method:", error);
      triggerToast("error", "Unable to update payment method.");
    }
  };

  const handleMovePaymentMethod = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= paymentMethods.length) return;

    const updated = [...paymentMethods];
    const [movedItem] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, movedItem);

    const reordered = updated.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));

    setPaymentMethods(reordered);

    try {
      await Promise.all(
        reordered.map((m) => updatePaymentMethod(m.id, { order: m.order }))
      );
    } catch (error) {
      console.error("Failed to save payment method order:", error);
      triggerToast("error", "Could not save order");
    }
  };

  const handleDeletePaymentMethod = async (method) => {
    if (!window.confirm(`Delete "${method.name}"?`)) return;

    try {
      await deletePaymentMethod(method.id);
      await fetchPaymentMethods();
      triggerToast("success", `"${method.name}" deleted`);
    } catch (error) {
      console.error("Delete payment method failed:", error);
      triggerToast("error", "Unable to delete payment method.");
    }
  };

  // ============================================================
  // TABS CONFIG
  // ============================================================
  const tabs = [
    { id: "store", label: "Store Profile", shortLabel: "Store", icon: Store },
    { id: "payments", label: "Payments", shortLabel: "Payments", icon: CreditCard },
    { id: "notifications", label: "Notifications", shortLabel: "Alerts", icon: Bell },
  ];

  const activeIndex = tabs.findIndex((t) => t.id === activeTab);
  const logoPreviewSrc = logo ? URL.createObjectURL(logo) : form.logo_url;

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
          transition: transform 0.32s cubic-bezier(0.32, 0.72, 0, 1);
          will-change: transform;
        }
      `}</style>

      <div className="w-full pb-36 lg:pb-12">
        {/* ======================================================
            TOAST FEEDBACK
        ====================================================== */}
        {toast.show && (
          <div className="fixed top-4 right-4 z-[9999] flex items-center gap-2 rounded-2xl border border-white/15 bg-slate-900/95 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xl backdrop-blur-xl tab-panel-anim">
            {toast.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle size={16} className="text-rose-400 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* ======================================================
            PAGE HEADER
        ====================================================== */}
        <div className="px-3.5 sm:px-8 pt-2 sm:pt-5 mb-4 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-800">
            Store Settings
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-400 mt-0.5">
            Manage shop details, checkout payment order, and alerts
          </p>
        </div>

        {/* ======================================================
            FULL-WIDTH CONTAINER (NO SIDE BEZELS)
        ====================================================== */}
        <div className="mx-3 sm:mx-6">
          {/* Floating Segmented Control */}
          <div className="relative grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1.5 backdrop-blur-md border border-white/70 shadow-2xs mb-5 max-w-2xl">
            <div
              style={{
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
              className="dock-slider absolute inset-y-1.5 left-1.5 w-[calc(33.333%-4px)] rounded-xl bg-white shadow-sm"
            />

            {tabs.map((tab) => {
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

          {/* ======================================================
              TAB 1: STORE PROFILE
          ====================================================== */}
          {activeTab === "store" && (
            <div
              key="store"
              className="tab-panel-anim rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs"
            >
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                      <Store size={13} className="text-orange-500" />
                      <span>Shop Name</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter shop name"
                      value={form.shop_name}
                      onChange={(e) =>
                        setForm({ ...form, shop_name: e.target.value })
                      }
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-sm font-semibold placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                      <Phone size={13} className="text-emerald-500" />
                      <span>Phone Number</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter contact number"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-sm font-semibold placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                    <MapPin size={13} className="text-indigo-500" />
                    <span>Shop Address</span>
                  </label>
                  <textarea
                    placeholder="Enter shop address"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    rows="2"
                    className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-sm font-semibold placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                      <FileBadge size={13} className="text-purple-500" />
                      <span>GST Number</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter GSTIN"
                      value={form.gst_number}
                      onChange={(e) =>
                        setForm({ ...form, gst_number: e.target.value })
                      }
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-sm font-semibold placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5 pl-1">
                      Receipt Footer Message
                    </label>
                    <input
                      type="text"
                      placeholder="Thank you for shopping with us!"
                      value={form.footer_message}
                      onChange={(e) =>
                        setForm({ ...form, footer_message: e.target.value })
                      }
                      className="w-full bg-slate-50/80 border border-slate-200 text-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 text-sm font-semibold placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>
                </div>

                {/* Logo Upload */}
                <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-black text-slate-600 uppercase tracking-wider mb-1">
                      <Upload size={13} className="text-indigo-500" />
                      <span>Shop Logo</span>
                    </label>
                    <p className="text-xs text-slate-400 mb-3">
                      Displayed at the top of printed customer bills
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setLogo(e.target.files[0])}
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer"
                    />
                  </div>

                  {logoPreviewSrc && (
                    <img
                      src={logoPreviewSrc}
                      alt="Logo Preview"
                      className="h-16 w-16 object-contain border border-slate-200 rounded-xl p-1.5 bg-white shadow-2xs shrink-0"
                    />
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-indigo-600 text-white px-7 py-3.5 rounded-2xl text-sm font-black shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Save size={16} />
                    <span>{savingSettings ? "Saving..." : "Save Settings"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ======================================================
              TAB 2: PAYMENT METHODS (REORDERABLE)
          ====================================================== */}
          {activeTab === "payments" && (
            <div
              key="payments"
              className="tab-panel-anim rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-800">
                    Checkout Payment Methods
                  </h2>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Reorder items to set their priority during billing
                  </p>
                </div>
                {paymentMethods.length > 1 && (
                  <span className="self-start sm:self-center text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">
                    Drag or use arrows
                  </span>
                )}
              </div>

              {/* Add Payment Input */}
              <div className="flex gap-2 mb-5">
                <input
                  type="text"
                  value={newPaymentMethod}
                  onChange={(e) => setNewPaymentMethod(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddPaymentMethod();
                    }
                  }}
                  placeholder="Add payment method (e.g. UPI, Cash, Swiggy)"
                  className="flex-1 min-w-0 bg-slate-50/80 border border-slate-200 rounded-xl sm:rounded-2xl px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />

                <button
                  type="button"
                  disabled={paymentMethodLoading || !newPaymentMethod.trim()}
                  onClick={handleAddPaymentMethod}
                  className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-orange-500 to-indigo-600 text-white text-sm font-black shadow-xs hover:opacity-95 active:scale-95 transition-all disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Plus size={16} />
                  <span>{paymentMethodLoading ? "Adding..." : "Add"}</span>
                </button>
              </div>

              {/* Reorderable List */}
              <div className="space-y-2.5">
                {paymentMethods.map((method, index) => (
                  <div
                    key={method.id}
                    draggable
                    onDragStart={() => setDraggedIndex(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedIndex !== null && draggedIndex !== index) {
                        handleMovePaymentMethod(
                          draggedIndex,
                          index - draggedIndex
                        );
                      }
                      setDraggedIndex(null);
                    }}
                    onDragEnd={() => setDraggedIndex(null)}
                    className={`flex items-center justify-between gap-3 bg-white border rounded-2xl p-3.5 sm:p-4 transition-all duration-200 ${
                      draggedIndex === index
                        ? "opacity-50 border-indigo-400 scale-[0.98]"
                        : "border-slate-200/80 hover:border-slate-300 shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                      <div className="hidden sm:flex text-slate-300 cursor-grab active:cursor-grabbing shrink-0">
                        <GripVertical size={16} />
                      </div>

                      {/* Up / Down Controls */}
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMovePaymentMethod(index, -1)}
                          aria-label="Move up"
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 flex items-center justify-center transition active:scale-90 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        >
                          <ArrowUp size={12} strokeWidth={2.5} />
                        </button>
                        <button
                          type="button"
                          disabled={index === paymentMethods.length - 1}
                          onClick={() => handleMovePaymentMethod(index, 1)}
                          aria-label="Move down"
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 flex items-center justify-center transition active:scale-90 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        >
                          <ArrowDown size={12} strokeWidth={2.5} />
                        </button>
                      </div>

                      {/* Rank Badge */}
                      <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-black text-slate-800 truncate">
                          {method.name}
                        </p>
                        <p
                          className={`text-[11px] font-bold mt-0.5 ${
                            method.is_active
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }`}
                        >
                          {method.is_active ? "Active" : "Disabled"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Fixed Toggle Switch (Contained cleanly inside track) */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={method.is_active}
                        onClick={() => handlePaymentMethodToggle(method)}
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                          method.is_active ? "bg-indigo-600" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            method.is_active ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePaymentMethod(method)}
                        aria-label={`Delete ${method.name}`}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}

                {paymentMethods.length === 0 && (
                  <div className="py-12 text-center text-xs font-semibold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    No payment methods configured yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================
              TAB 3: NOTIFICATIONS
          ====================================================== */}
          {activeTab === "notifications" && (
            <div
              key="notifications"
              className="tab-panel-anim rounded-2xl sm:rounded-[28px] bg-white/90 backdrop-blur-md border border-slate-200/80 p-4 sm:p-7 shadow-xs"
            >
              <div className="flex items-center justify-between gap-4 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="h-11 w-11 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Bell size={20} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-black text-slate-800">
                      Bill Notifications
                    </h2>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Get notified on this device whenever a new bill is created
                    </p>
                  </div>
                </div>

                {/* Fixed Notification Toggle Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={notificationPermission === "granted"}
                  disabled={
                    notificationLoading ||
                    notificationPermission === "unsupported"
                  }
                  onClick={handleNotificationToggle}
                  className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors duration-200 ${
                    notificationPermission === "granted"
                      ? "bg-indigo-600"
                      : "bg-slate-300"
                  } ${
                    notificationLoading
                      ? "opacity-60 cursor-wait"
                      : "cursor-pointer"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
                      notificationPermission === "granted"
                        ? "translate-x-6"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                    notificationPermission === "granted"
                      ? "bg-emerald-500 animate-pulse"
                      : notificationPermission === "denied"
                      ? "bg-rose-500"
                      : "bg-slate-300"
                  }`}
                />
                <p className="text-xs font-semibold text-slate-500">
                  {notificationLoading
                    ? "Enabling notifications..."
                    : notificationPermission === "granted"
                    ? "Notifications are enabled on this device."
                    : notificationPermission === "denied"
                    ? "Notifications are blocked. Enable them from your device settings."
                    : notificationPermission === "unsupported"
                    ? "Notifications are not supported on this browser."
                    : "Notifications are currently off. Turn on the switch to enable them."}
                </p>
              </div>

              {notificationMessage && (
                <p className="mt-3 text-xs font-bold text-indigo-600 bg-indigo-50/70 border border-indigo-100 rounded-xl px-3.5 py-2.5">
                  {notificationMessage}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default StoreSettings;