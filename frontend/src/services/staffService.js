import api from "./api";

export const getStaff =
  async () => {

    const response =
      await api.get("/staff");

    return response.data;
  };

export const createStaff =
  async (staff) => {

    const response =
      await api.post(
        "/staff",
        staff
      );

    return response.data;
  };

export const updateStaff =
  async (
    id,
    staff
  ) => {

    const response =
      await api.put(
        `/staff/${id}`,
        staff
      );

    return response.data;
  };

export const deleteStaff =
  async (id) => {

    const response =
      await api.delete(
        `/staff/${id}`
      );

    return response.data;
  };
