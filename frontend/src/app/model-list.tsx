"use client";

import { useEffect, useState } from "react";
import { deleteModel, modelError, pageSize, setModelEnabled, type Model } from "@/api/models";
import { useModelStore } from "@/stores/models";
import AddModel from "./add-model";
import ModelDetail from "./model-detail";

export default function ModelList() {
  const { models, total, query, overview, loading, error, load } = useModelStore();
  const [keyword, setKeyword] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const pages = Math.ceil(total / pageSize);
  const providers = overview?.providers ?? [];

  useEffect(() => {
    void load({ page: 1 }, true);
  }, [load]);

  useEffect(() => {
    const search = keyword.trim() || undefined;
    if (search === query.keyword || saving) return;
    const timer = setTimeout(() => {
      void load({ ...query, page: 1, keyword: search });
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword, query, load, saving]);

  function onAdded() {
    setKeyword("");
    setActionError("");
    // 新模型追加在列表末尾。
    const page = Math.ceil(((overview?.total ?? 0) + 1) / pageSize);
    void load({ page }, true);
  }

  async function changeModel(model: Model, action: "delete" | "toggle") {
    const deleting = action === "delete";
    if (deleting && !window.confirm(`确认删除模型“${model.id}”吗？`)) return;
    setSaving(true);
    setActionError("");
    try {
      if (deleting) await deleteModel(model.id);
      else await setModelEnabled(model.id, !model.enabled);
      await load(query, true);
    } catch (error) {
      setActionError(modelError(error, deleting ? "删除失败，请重试。" : "更新状态失败，请重试。"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <header>
        <div className="brand">
          <h1>模型管理</h1>
          <p>AI Platform / 模型配置</p>
        </div>
        <AddModel onAdded={onAdded} disabled={loading || saving} />
      </header>

      <section className="stats" aria-label="模型统计">
        <div>全部模型<strong>{overview?.total ?? "—"}</strong></div>
        <div>已启用<strong className="online">{overview?.enabled ?? "—"}</strong></div>
        <div>已停用<strong>{overview ? overview.total - overview.enabled : "—"}</strong></div>
      </section>

      <input type="search" placeholder="搜索模型名称" aria-label="搜索模型名称" maxLength={100}
        disabled={saving} value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <div className="filters">
        <select aria-label="服务商" disabled={saving} value={query.provider ?? ""}
          onChange={(event) => load({ ...query, page: 1, provider: event.target.value || undefined })}>
          <option value="">全部服务商</option>
          {query.provider && !providers.includes(query.provider) && <option>{query.provider}</option>}
          {providers.map((item) => <option key={item}>{item}</option>)}
        </select>
        <datalist id="providers">
          {providers.map((item) => <option key={item} value={item} />)}
        </datalist>
        <select aria-label="状态" disabled={saving} value={query.enabled?.toString() ?? ""}
          onChange={(event) => {
            const value = event.target.value;
            void load({ ...query, page: 1, enabled: value ? value === "true" : undefined });
          }}>
          <option value="">全部状态</option>
          <option value="true">启用</option>
          <option value="false">停用</option>
        </select>
      </div>

      {actionError && <p role="alert" className="danger">{actionError}</p>}
      <table aria-busy={loading}>
        <thead>
          <tr><th>模型名称</th><th>服务商</th><th>状态</th><th>操作</th></tr>
        </thead>
        <tbody>
          {!loading && !error && models.map((model) => (
            <tr key={model.id}>
              <td>{model.name}<small>{model.id}</small></td>
              <td>{model.provider}</td>
              <td className={model.enabled ? "online" : "muted"}>{model.enabled ? "启用" : "停用"}</td>
              <td>
                <div className="actions">
                  <button disabled={saving} onClick={() => setDetailId(model.id)}>详情</button>
                  <button disabled={saving} onClick={() => changeModel(model, "toggle")}>
                    {model.enabled ? "停用" : "启用"}
                  </button>
                  <button disabled={saving} className="danger" aria-label={`删除 ${model.name}`}
                    onClick={() => changeModel(model, "delete")}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 6h18M9 6V3h6v3M5 6l1.5 15h11L19 6M10 10v7m4-7v7" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {loading && <p className="empty" role="status">正在加载模型…</p>}
      {error && <p className="empty danger" role="alert">{error}</p>}
      {!loading && !error && !models.length && (
        <p className="empty">{overview?.total ? "没有匹配的模型" : "暂无模型"}</p>
      )}
      <footer>
        <span aria-live="polite">{!loading && !error && `共 ${total} 条记录`}</span>
        {!loading && !error && pages > 1 && (
          <div className="actions">
            <button disabled={saving || query.page === 1} onClick={() => load({ ...query, page: query.page - 1 })}>上一页</button>
            <span>{query.page} / {pages}</span>
            <button disabled={saving || query.page === pages} onClick={() => load({ ...query, page: query.page + 1 })}>下一页</button>
          </div>
        )}
        <button disabled={loading || saving} onClick={() => {
          setActionError("");
          void load(query, true);
        }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 11a8 8 0 0 1 13.7-5.6L20 8m0-5v5h-5M20 13a8 8 0 0 1-13.7 5.6L4 16m0 5v-5h5" />
          </svg>
          刷新
        </button>
      </footer>
      {detailId && <ModelDetail id={detailId} onClose={() => setDetailId(null)} />}
    </main>
  );
}
