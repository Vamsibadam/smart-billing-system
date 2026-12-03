import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";
import ChangePassword from "./pages/ChangePassword";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Billing from "./pages/Billing";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import BillHistory from "./pages/BillHistory";
import StoreSettings from "./pages/StoreSettings";
import InvoicePreview from "./pages/InvoicePreview";
import Ingredients from "./pages/Ingredients";
import DashboardExpenses from "./pages/DashboardExpenses";
import Discounts from "./pages/Discounts";
import Engagement from "./pages/Engagement";
import WhatsApp from "./pages/WhatsApp";
import PublicInvoice from "./pages/PublicInvoice";
import { recoverPendingInventory } from "./utils/inventoryRecovery";
import { ReportsStateProvider } from "./context/ReportsStateContext";
import {
  useEffect,
  useState,
} from "react";

import {
  registerPushNotifications,
} from "./services/pushNotificationService";

function App() {
  const [notificationPermission, setNotificationPermission] =
    useState(
      "Notification" in window
        ? Notification.permission
        : "unsupported"
    );

  useEffect(() => {

    const token =
      localStorage.getItem("access_token");

    if (!token) {
      return;
    }

    // If already allowed, silently sync.
    if (
      "Notification" in window &&
      Notification.permission === "granted"
    ) {

      registerPushNotifications(false);

    }

  }, []);
  const enableNotifications = async () => {

    const result =
      await registerPushNotifications(true);

    if (result.success) {

      setNotificationPermission(
        "granted"
      );

    } else if (
      "Notification" in window
    ) {

      setNotificationPermission(
        Notification.permission
      );
    }
  };
  useEffect(() => {

    recoverPendingInventory();

  }, []);
  useEffect(() => {

    recoverPendingInventory();

  }, []);


  useEffect(() => {

    const token =
      localStorage.getItem(
        "access_token"
      );

    if (!token) {
      return;
    }

    registerPushNotifications();

  }, []);

  return (

    <BrowserRouter>
      <ReportsStateProvider>
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
          <Route
            path="/login"
            element={
              localStorage.getItem("access_token") ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login />
              )
            }
          />
          <Route
            path="/"
            element={
              localStorage.getItem("access_token") ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login />
              )
            }
          />
          <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
          <Route path="/bill-history" element={<ProtectedRoute><BillHistory /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><StoreSettings /></ProtectedRoute>} />
          <Route path="/invoice/:id" element={<ProtectedRoute><InvoicePreview /></ProtectedRoute>} />
          <Route path="/ingredients" element={<ProtectedRoute><Ingredients /></ProtectedRoute>} />
          <Route path="/dashboard/expenses" element={<ProtectedRoute><DashboardExpenses /></ProtectedRoute>} />
          <Route path="/engagement" element={<ProtectedRoute><Engagement /></ProtectedRoute>} />
          <Route path="/engagement/whatsapp" element={<ProtectedRoute><WhatsApp /></ProtectedRoute>} />
          <Route path="/engagement/discounts" element={<ProtectedRoute><Discounts /></ProtectedRoute>} />
          <Route path="/invoice/public/:token" element={<PublicInvoice />} />


        </Routes>
      </ReportsStateProvider>
    </BrowserRouter>
  );
}

export default App;