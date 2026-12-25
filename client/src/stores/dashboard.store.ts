import { create } from "zustand";
import axios from "axios";
import api from "../api/axios";
import type { DashboardData } from "../types";

interface DashboardState {
  dashboard: DashboardData | null;
  loading: boolean;
  error: string | null;
  fetchDashboard: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  dashboard: null,
  loading: false,
  error: null,

  fetchDashboard: async () => {
    set({ loading: true, error: null });

    try {
      const response = await api.get("/dashboard");

      // const dashboard = response.data?.data ?? response.data;
         const dashboard: DashboardData =
        response.data?.data ?? response.data;

      set({
        dashboard,
        loading: false,
      });
    } catch (error: unknown) {

      let errorMessage = "Unable to load dashboard";

      if (axios.isAxiosError<{ message?: string }>(error)) {
        errorMessage = error.response?.data?.message ?? errorMessage;
      }
      set({
        loading: false,
         error: errorMessage,
        // error: error.response?.data?.message ??
        //   "Unable to load dashboard",
      });
    }
  },
}));