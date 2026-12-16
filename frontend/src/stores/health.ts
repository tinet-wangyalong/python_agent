import { create } from "zustand";
import { getHealth } from "@/api/health";

type HealthState = {
  status: "idle" | "loading" | "online" | "error";
  service: string;
  check: () => Promise<void>;
};

export const useHealthStore = create<HealthState>((set, get) => ({
  status: "idle",
  service: "",
  check: async () => {
    if (get().status === "loading") return;
    set({ status: "loading", service: "" });
    try {
      const data = await getHealth();
      set({
        service: data.service,
        status: data.status === "ok" ? "online" : "error",
      });
    } catch {
      set({ status: "error" });
    }
  },
}));
