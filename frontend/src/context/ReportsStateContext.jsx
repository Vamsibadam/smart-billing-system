import { createContext, useContext, useState } from "react";

const initialState = {
  activeTab: "general",

  startDate: "",
  endDate: "",
  report: null,

  productStartDate: "",
  productEndDate: "",
  productSearch: "",
  selectedProduct: null,
  productReport: null,
  showAllProducts: false,

  categoryStartDate: "",
  categoryEndDate: "",
  selectedCategoryIds: [],
  categoryReport: null,
  shortcutName: "",
  editingShortcutId: null,
};

const ReportsStateContext = createContext(null);

export function ReportsStateProvider({ children }) {
  const [state, setState] = useState(initialState);

  return (
    <ReportsStateContext.Provider value={[state, setState]}>
      {children}
    </ReportsStateContext.Provider>
  );
}

export function useReportsState() {
  const context = useContext(ReportsStateContext);

  if (!context) {
    throw new Error(
      "useReportsState must be used inside ReportsStateProvider"
    );
  }

  return context;
}