import api from "./api";

export const getInvoices = async (params = {}) => {
  const response = await api.get("/invoices", { params });
  return response.data;
};

export const createInvoice = async (data) => {
  const response = await api.post("/invoices", data);
  return response.data;
};

export const updatePaymentStatus = async (id, paymentStatus) => {
  const response = await api.patch(`/invoices/${id}/payment`, { paymentStatus });
  return response.data;
};

export const deleteInvoice = async (id) => {
  const response = await api.delete(`/invoices/${id}`);
  return response.data;
};

export const getInvoiceSummary = async () => {
  const response = await api.get("/invoices/summary");
  return response.data;
};

