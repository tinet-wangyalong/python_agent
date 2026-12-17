import { api } from "./client";

export async function getHealth(signal: AbortSignal) {
  const { data } = await api.get<{ status: string; service: string }>("/health", { signal });
  return data;
}
