import api from "./api";

export const getDistributorInfo = async () => {
  const response = await api.get("/distributors");
  return response.data;
};

export const getDistributors = async () => {
  const response = await api.get("/distributors");
  return response.data;
};

export const createDistributor = async (distributor) => {
  const response = await api.post("/distributors", distributor);
  return response.data;
};

export const updateDistributor = async (id, data) => {
  const response = await api.put(`/distributors/${id}`, data);
  return response.data;
};

export const deleteDistributor = async (id) => {
  const response = await api.delete(`/distributors/${id}`);
  return response.data;
};

// Distributor-specific: get only orders for a given distributorId
export const getMyOrders = async (distributorId, params = {}) => {
  const response = await api.get("/orders", {
    params: { ...params, distributorId },
  });
  return response.data;
};

export const getPendingDeliveries = async () => {
  const response = await api.get("/orders", { params: { status: "Pending" } });
  return response.data;
};

export const getRegisteredDistributorUsers = async () => {
  const response = await api.get("/distributors/registered-users");
  return response.data;
};

export const sendLinkRequest = async (data) => {
  const response = await api.post("/distributors/link-request", data);
  return response.data;
};

export const getLinkRequests = async () => {
  const response = await api.get("/distributors/link-requests");
  return response.data;
};

export const respondToLinkRequest = async (id, action) => {
  const response = await api.patch(`/distributors/link-request/${id}`, { action });
  return response.data;
};
