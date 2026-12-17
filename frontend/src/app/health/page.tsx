"use client";

import { Banner, Button, Spin, Typography } from "@douyinfe/semi-ui";
import styles from "./health.module.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getHealth } from "@/api/health";

export default function HealthPage() {
  const [status, setStatus] = useState<"loading" | "online" | "error">("loading");
  const [service, setService] = useState("");
  const loading = status === "loading";

  useEffect(() => {
    if (!loading) return;
    const controller = new AbortController();
    const { signal } = controller;
    getHealth(signal).then(data => {
      if (signal.aborted) return;
      setService(data.service);
      setStatus(data.status === "ok" ? "online" : "error");
    }).catch(() => {
      if (!signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [loading]);

  return (
    <main className={`panel ${styles.health}`}>
      <Link href="/">← 返回模型管理</Link>
      <Typography.Title heading={4}>服务状态</Typography.Title>
      <div role="status">
        {loading && <Spin tip="正在检查后端服务…" />}
        {status === "online" && <Banner type="success" closeIcon={null} description={`运行正常 · ${service}`} />}
        {status === "error" && <Banner type="danger" closeIcon={null} description="健康检查失败，请确认后端已启动。" />}
      </div>
      <Button theme="solid" loading={loading} onClick={() => setStatus("loading")}>重新检查</Button>
    </main>
  );
}
