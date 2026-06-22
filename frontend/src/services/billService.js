import api from "./api";

export const createBill = async (bill) => {
  const response = await api.post("/bills", bill);
  return response.data;
};

export const getBills = async () => {
  const response = await api.get("/bills");
  return response.data;
};