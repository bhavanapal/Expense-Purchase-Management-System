import api from "./axios";

export const authAPI = {
  login: async (data: {
    email: string;
    password: string;
  }) => {
    const response = await api.post("/auth/login", data);
    // return response.data;
    const token = response.data.token;

  localStorage.setItem("token", token);

  return response.data;
  },

  register: async (data: {
    name: string;
    email: string;
    password: string;
  }) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },
};