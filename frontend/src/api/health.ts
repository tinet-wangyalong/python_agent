import { api } from "./client";

export async function getHealth() {
  const { data } = await api.get<{ status: string; service: string }>("/health");
  return data;
}
