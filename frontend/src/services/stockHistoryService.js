import api from "./api";

export const getStockHistory = async (params = {}) => {
  const response = await api.get("/stock-history", { params });
  return response.data;
};

export const createStockLog = async (log) => {
  const response = await api.post("/stock-history", log);
  return response.data;
};
