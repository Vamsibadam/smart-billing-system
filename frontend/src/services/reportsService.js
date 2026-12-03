
import api from "../api/axios";

// ==========================================
// GENERAL SALES REPORT
// ==========================================

export const getRangeReport = async (startDate, endDate) => {
  const response = await api.get(
    `/reports/range/?start_date=${startDate}&end_date=${endDate}`
  );

  return response.data;
};

// ==========================================
// EXPORT REPORTS
// ==========================================

export const exportPdf = (startDate, endDate) => {
  window.open(
    `${import.meta.env.VITE_API_URL}/reports/export/pdf/?start_date=${startDate}&end_date=${endDate}`
  );
};

export const exportExcel = (startDate, endDate) => {
  window.open(
    `${import.meta.env.VITE_API_URL}/reports/export/excel/?start_date=${startDate}&end_date=${endDate}`
  );
};

export const exportCsv = (startDate, endDate) => {
  window.open(
    `${import.meta.env.VITE_API_URL}/reports/export/csv/?start_date=${startDate}&end_date=${endDate}`
  );
};

// ==========================================
// PRODUCT SALES REPORT
// ==========================================

export const getProductSalesReport = async (
  productId,
  startDate,
  endDate
) => {
  const response = await api.get(
    `/reports/product/?product_id=${productId}&start_date=${startDate}&end_date=${endDate}`
  );

  return response.data;
};

// ==========================================
// PRODUCT CATEGORIES
// ==========================================

export const getProductCategories = async () => {
  const response = await api.get("/products/categories/");

  return response.data;
};

// ==========================================
// CATEGORY SALES REPORT
// ==========================================

export const getCategorySalesReport = async (
  categoryIds,
  startDate,
  endDate
) => {
  const params = new URLSearchParams();

  params.append("start_date", startDate);
  params.append("end_date", endDate);

  // Send each category ID as a separate query parameter.
  // Example: category_ids=3&category_ids=16
  categoryIds.forEach((id) => {
    params.append("category_ids", String(id));
  });

  const response = await api.get(
    `/reports/category-sales/?${params.toString()}`
  );

  return response.data;
};

// ==========================================
// CATEGORY REPORT SHORTCUTS
// ==========================================

export const getCategoryShortcuts = async () => {
  const response = await api.get(
    "/reports/category-shortcuts/"
  );

  return response.data;
};

export const createCategoryShortcut = async (data) => {
  const response = await api.post(
    "/reports/category-shortcuts/",
    data
  );

  return response.data;
};

export const updateCategoryShortcut = async (id, data) => {
  const response = await api.put(
    `/reports/category-shortcuts/${id}/`,
    data
  );

  return response.data;
};

export const deleteCategoryShortcut = async (id) => {
  const response = await api.delete(
    `/reports/category-shortcuts/${id}/`
  );

  return response.data;
};
