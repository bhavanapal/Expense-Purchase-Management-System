import { create } from "zustand";
import { resourceAPI } from "../api/resource.api";
import type { ResourceType } from "../types";

interface ResourceState {
  records: Record<string, any[]>;
  loading: boolean;
  error: string | null;

  fetchRecords: (resource: ResourceType) => Promise<void>;

  createRecord: (
    resource: ResourceType,
    data: Record<string, unknown>
  ) => Promise<void>;

  updateRecord: (
    resource: ResourceType,
    id: string,
    data: Record<string, unknown>
  ) => Promise<void>;

  deleteRecord: (
    resource: ResourceType,
    id: string
  ) => Promise<void>;
}

const extractRecords = (response: any): any[] => {
  const records = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(records)) return records;

  if (Array.isArray(records?.items)) return records.items;

  return [];
};

export const useResourceStore = create<ResourceState>((set, get) => ({
  records: {},
  loading: false,
  error: null,

  fetchRecords: async (resource) => {
    set({ loading: true, error: null });

    try {
      const response = await resourceAPI.getAll(resource);

      set((state) => ({
        records: {
          ...state.records,
          [resource]: extractRecords(response),
        },
        loading: false,
      }));
    } catch (error: any) {
      set({
        loading: false,
        error:
          error.response?.data?.message ??
          "Unable to fetch records",
      });

      throw error;
    }
  },

  createRecord: async (resource, data) => {
    set({ loading: true, error: null });

    try {
      await resourceAPI.create(resource, data);
      await get().fetchRecords(resource);

      set({ loading: false });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message ?? "Creation failed",
      });

      throw error;
    }
  },

  updateRecord: async (resource, id, data) => {
    set({ loading: true, error: null });

    try {
      await resourceAPI.update(resource, id, data);
      await get().fetchRecords(resource);

      set({ loading: false });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message ?? "Update failed",
      });

      throw error;
    }
  },

  deleteRecord: async (resource, id) => {
    set({ loading: true, error: null });

    try {
      await resourceAPI.delete(resource, id);

      set((state) => ({
        records: {
          ...state.records,
          [resource]: (state.records[resource] ?? []).filter(
            (record) => record._id !== id
          ),
        },
        loading: false,
      }));
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message ?? "Delete failed",
      });

      throw error;
    }
  },
}));