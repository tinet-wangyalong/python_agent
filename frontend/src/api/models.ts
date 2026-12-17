import { isAxiosError } from "axios";
import { api } from "./client";

export type Model = {
  id: string;
  name: string;
  provider: string;
  enabled: boolean;
};

export type ModelCreate = Omit<Model, "enabled"> & { enabled?: boolean };

export type ModelQuery = {
  page: number;
  id?: string;
  keyword?: string;
  provider?: string;
  enabled?: boolean;
};

export type ModelListResponse = {
  items: Model[];
  total: number;
  page: number;
  page_size: number;
};

const path = "/v1/models";
const modelPath = (id: string) => `${path}/${encodeURIComponent(id)}`;
export const pageSize = 10;

export async function getModels(query: ModelQuery, signal: AbortSignal, size = pageSize) {
  const { data } = await api.get<ModelListResponse>(path, {
    params: { ...query, page_size: size },
    signal,
  });
  return data;
}

export async function getModel(id: string, signal: AbortSignal) {
  const { data } = await api.get<Model>(modelPath(id), { signal });
  return data;
}

export async function createModel(model: ModelCreate) {
  const { data } = await api.post<Model>(path, model);
  return data;
}

export async function setModelEnabled(id: string, enabled: boolean) {
  const { data } = await api.patch<Model>(modelPath(id), { enabled });
  return data;
}

export async function deleteModel(id: string) {
  await api.delete(modelPath(id));
}

export function modelError(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (error.response?.status === 422) {
      const issue = Array.isArray(detail) ? detail[0] : undefined;
      if (issue?.type === "value_error" && typeof issue.msg === "string") {
        return issue.msg.replace(/^Value error, /, "");
      }
      return "请检查模型信息是否填写正确。";
    }
    if (!error.response) return "无法连接后端服务，请稍后重试。";
  }
  return fallback;
}
