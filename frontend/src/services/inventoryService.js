import api from "./api";

export const getMedicines =
  async (params = {}) => {

    const response =
      await api.get("/inventory", { params });

    return response.data;
  };

export const createMedicine =
  async (medicine) => {

    const response =
      await api.post(
        "/inventory",
        medicine
      );

    return response.data;
  };

export const updateMedicine =
  async (
    id,
    medicine
  ) => {

    const response =
      await api.put(
        `/inventory/${id}`,
        medicine
      );

    return response.data;
  };

export const deleteMedicine =
  async (id) => {

    const response =
      await api.delete(
        `/inventory/${id}`
      );

    return response.data;
  };
