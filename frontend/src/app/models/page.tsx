"use client";

import "@douyinfe/semi-ui/react19-adapter";
import { useEffect, useState } from "react";
import {
  Banner, Button, Empty, Input, Popconfirm, Select, Space, Switch, Table, Toast, Typography,
} from "@douyinfe/semi-ui";
import { IconDelete, IconRefresh, IconSearch } from "@douyinfe/semi-icons";
import {
  deleteModel, getModels, modelError, pageSize, setModelEnabled,
  type Model, type ModelListResponse, type ModelQuery,
} from "@/api/models";
import styles from "./models.module.css";
import AddModel from "./add-model";
import ModelDetail from "./model-detail";

type Overview = { total: number; enabled: number; providers: string[] };

export default function ModelsPage() {
  const [query, setQuery] = useState<ModelQuery>({ page: 1 });
  const [list, setList] = useState<ModelListResponse>();
  const [overview, setOverview] = useState<Overview>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [modelId, setModelId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = loading || saving;
  const providers = overview?.providers ?? [];

  function load(next: ModelQuery, refresh = false) {
    setQuery(next);
    if (refresh) setOverview(undefined);
    setError("");
    setLoading(true);
  }

  useEffect(() => {
    if (!loading) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function fetchList() {
      const data = await getModels(query, signal);
      if (signal.aborted) return;
      // 删除末页最后一项后，回到仍有数据的页码。
      const lastPage = Math.max(1, Math.ceil(data.total / pageSize));
      if (query.page > lastPage) {
        setQuery({ ...query, page: lastPage });
        return;
      }
      const summary = overview ?? await getOverview(query, data, signal);
      if (signal.aborted) return;
      setOverview(summary);
      setList(data);
      setLoading(false);
    }

    fetchList().catch(error => {
      if (signal.aborted) return;
      setError(modelError(error, "加载模型失败，请刷新重试。"));
      setLoading(false);
    });
    return () => controller.abort();
  }, [query, loading, overview]);

  useEffect(() => {
    const search = keyword.trim() || undefined;
    const id = modelId.trim() || undefined;
    if (saving || (search === query.keyword && id === query.id)) return;
    const timer = setTimeout(() => load({ ...query, page: 1, id, keyword: search }), 300);
    return () => clearTimeout(timer);
  }, [keyword, modelId, query, saving]);

  function onAdded() {
    setKeyword("");
    setModelId("");
    // 后端把新模型追加在末页。
    load({ page: Math.ceil(((overview?.total ?? 0) + 1) / pageSize) }, true);
    Toast.success("已添加模型");
  }

  async function changeModel(request: Promise<unknown>, success: string) {
    setSaving(true);
    try {
      await request;
      load(query, true);
      Toast.success(success);
    } catch (error) {
      Toast.error(modelError(error, "操作失败，请重试。"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className={`panel ${styles.models}`}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <Typography.Title heading={4}>模型管理</Typography.Title>
          <Typography.Text type="tertiary">AI Platform / 模型配置</Typography.Text>
        </div>
        <AddModel providers={providers} onAdded={onAdded} disabled={busy} />
      </header>

      <section className={styles.stats} aria-label="模型统计">
        <div>全部模型<strong>{overview?.total ?? "—"}</strong></div>
        <div>已启用<strong>{overview?.enabled ?? "—"}</strong></div>
        <div>已停用<strong>{overview ? overview.total - overview.enabled : "—"}</strong></div>
      </section>

      <div className={styles.filters}>
        <Input prefix={<IconSearch />} placeholder="搜索模型名称" aria-label="搜索模型名称"
          maxLength={100} showClear disabled={saving} value={keyword} onChange={setKeyword} />
        <Input placeholder="精确匹配模型 ID" aria-label="模型 ID"
          showClear disabled={saving} value={modelId} onChange={setModelId} />
        <span hidden id="provider-label">服务商</span>
        <Select aria-labelledby="provider-label" value={query.provider ?? ""} disabled={saving}
          onChange={value => load({ ...query, page: 1, provider: value ? String(value) : undefined })}>
          <Select.Option value="">全部服务商</Select.Option>
          {providers.map(p => <Select.Option key={p} value={p}>{p}</Select.Option>)}
        </Select>
        <span hidden id="status-label">状态</span>
        <Select aria-labelledby="status-label" value={query.enabled?.toString() ?? ""} disabled={saving}
          onChange={value => load({ ...query, page: 1, enabled: value ? value === "true" : undefined })}>
          <Select.Option value="">全部状态</Select.Option>
          <Select.Option value="true">启用</Select.Option>
          <Select.Option value="false">停用</Select.Option>
        </Select>
        <Button icon={<IconRefresh />} aria-label="刷新" title="刷新" disabled={busy} onClick={() => load(query, true)} />
      </div>

      {error && <Banner type="danger" description={error} closeIcon={null} />}
      <Table<Model> rowKey="id" loading={loading} dataSource={error ? [] : list?.items ?? []}
        empty={loading || error ? null : <Empty description={overview?.total ? "没有匹配的模型" : "暂无模型"} />}
        pagination={!error && { currentPage: query.page, pageSize, total: list?.total ?? 0, disabled: saving,
          onPageChange: page => load({ ...query, page }) }}
        columns={[
          { title: "模型名称", dataIndex: "name", render: (name, model) => (
            <div>{name}<Typography.Paragraph type="tertiary" size="small">{model.id}</Typography.Paragraph></div>
          ) },
          { title: "服务商", dataIndex: "provider" },
          { title: "状态", dataIndex: "enabled", width: 112, render: (enabled, model) => (
            <Space>
              <Switch size="small" aria-label={`启用 ${model.name}`} checked={enabled} disabled={busy}
                onChange={checked => changeModel(setModelEnabled(model.id, checked), checked ? "已启用模型" : "已停用模型")} />
              <Typography.Text type={enabled ? "success" : "tertiary"}>{enabled ? "启用" : "停用"}</Typography.Text>
            </Space>
          ) },
          { title: "操作", align: "right", width: 120, render: (_, model) => (
            <Space>
              <Button theme="borderless" disabled={busy} onClick={() => setDetailId(model.id)}>详情</Button>
              <Popconfirm title={`确认删除模型“${model.id}”吗？`} okText="删除" position="topRight"
                okButtonProps={{ type: "danger" }} onConfirm={() => changeModel(deleteModel(model.id), "已删除模型")}>
                <Button theme="borderless" type="danger" icon={<IconDelete />} aria-label={`删除 ${model.name}`} disabled={busy} />
              </Popconfirm>
            </Space>
          ) },
        ]}
      />
      {detailId && <ModelDetail id={detailId} onClose={() => setDetailId(null)} />}
    </main>
  );
}

// 列表接口没有全局统计和服务商选项，优先复用已返回的完整列表。
async function getOverview(query: ModelQuery, list: ModelListResponse, signal: AbortSignal) {
  const filtered = query.id || query.keyword || query.provider || query.enabled !== undefined;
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
