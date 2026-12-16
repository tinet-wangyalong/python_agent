import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "模型管理 · AI Platform",
  description: "AI Platform 模型配置",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
