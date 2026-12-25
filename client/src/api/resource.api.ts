import api from "./axios";
import type { ResourceType } from "../types";

export const resourceAPI = {
  getAll: async (resource: ResourceType, params = {}) => {
    const response = await api.get(`/${resource}`, { params });
    return response.data;
  },

  getById: async (resource: ResourceType, id: string) => {
    const response = await api.get(`/${resource}/${id}`);
    return response.data;
  },

  create: async (resource: ResourceType, data: Record<string, unknown>) => {
    const response = await api.post(`/${resource}`, data);
    return response.data;
  },

  update: async (
    resource: ResourceType,
    id: string,
    data: Record<string, unknown>
  ) => {
    const response = await api.put(`/${resource}/${id}`, data);
    return response.data;
  },

  delete: async (resource: ResourceType, id: string) => {
    const response = await api.delete(`/${resource}/${id}`);
    return response.data;
  },
};