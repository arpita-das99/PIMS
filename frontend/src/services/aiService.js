import api from "./api";

export const getAIPayload = async () => {
  const response = await api.get("/dashboard/ai-payload");
  return response.data;
};

export const getBusinessGrowthData = async (payload) => {
  const response = await api.post("/ai/business-growth", payload);
  return response.data;
};

export const getDemandForecastData = async (area) => {
  const response = await api.post("/ai/demand-forecast", { area });
  return response.data;
};

export const getFinancialAnalysisData = async (payload) => {
  const response = await api.post("/ai/financial-analysis", payload);
  return response.data;
};

export const getAIDemoData = async () => {
  const response = await api.get("/ai/demo");
  return response.data;
};
