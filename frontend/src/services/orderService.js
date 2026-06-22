import api from "./api";

export const getOrders = async (params = {}) => {
  const response = await api.get("/orders", { params });
  return response.data;
};

export const createOrder = async (order) => {
  const response = await api.post("/orders", order);
  return response.data;
};

export const updateOrder = async (id, order) => {
  const response = await api.put(`/orders/${id}`, order);
  return response.data;
};

export const deleteOrder = async (id) => {
  const response = await api.delete(`/orders/${id}`);
  return response.data;
};
