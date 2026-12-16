"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useHealthStore } from "@/stores/health";

export default function HealthPage() {
  const { status, service, check } = useHealthStore();
  const loading = status === "idle" || status === "loading";

  useEffect(() => {
    void check();
  }, [check]);

  return (
    <main>
      <Link href="/">← 返回模型管理</Link>
      <h1>服务状态</h1>
      <div role="status">
        {loading && "正在检查后端服务…"}
        {status === "online" && <span className="online">运行正常 · {service}</span>}
        {status === "error" && "健康检查失败，请确认后端已启动。"}
      </div>
      <button className="primary" disabled={loading} onClick={check}>重新检查</button>
    </main>
  );
}
