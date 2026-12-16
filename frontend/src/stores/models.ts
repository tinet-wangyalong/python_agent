import { create } from "zustand";
import {
  getModels, modelError, pageSize,
  type Model, type ModelListResponse, type ModelQuery,
} from "@/api/models";

type Overview = { total: number; enabled: number; providers: string[] };

type ModelState = {
  query: ModelQuery;
  models: Model[];
  total: number;
  overview: Overview | null;
  loading: boolean;
  error: string;
  load: (query?: ModelQuery, refresh?: boolean) => Promise<void>;
};

// 列表接口没有全局统计和服务商选项，优先复用已返回的完整列表。
async function getOverview(query: ModelQuery, list: ModelListResponse, signal: AbortSignal) {
  const filtered = query.keyword || query.provider || query.enabled !== undefined;
  let batch = !filtered && list.items.length === list.total
    ? list
    : await getModels({ page: 1 }, signal, 100);
  const providers = new Set<string>();
  let enabled = 0;
  while (true) {
    for (const model of batch.items) {
      providers.add(model.provider);
      if (model.enabled) enabled++;
    }
    if (batch.page * batch.page_size >= batch.total) break;
    batch = await getModels({ page: batch.page + 1 }, signal, 100);
  }
  return { total: batch.total, enabled, providers: [...providers] };
}

export const useModelStore = create<ModelState>((set, get) => {
  let request: AbortController | undefined;

  return {
    query: { page: 1 },
    models: [],
    total: 0,
    overview: null,
    loading: true,
    error: "",
    load: async (query = get().query, refresh = false) => {
      request?.abort();
      request = new AbortController();
      const { signal } = request;
      set({ query, loading: true, error: "", ...(refresh && { overview: null }) });
      try {
        let list = await getModels(query, signal);
        const lastPage = Math.max(1, Math.ceil(list.total / pageSize));
        if (query.page > lastPage) {
          query = { ...query, page: lastPage };
          list = await getModels(query, signal);
        }
        const overview = get().overview ?? await getOverview(query, list, signal);
        if (!signal.aborted) {
          set({ query, models: list.items, total: list.total, overview, loading: false });
        }
      } catch (error) {
        if (!signal.aborted) {
          set({ loading: false, error: modelError(error, "加载模型失败，请刷新重试。") });
        }
      }
    },
  };
});
