# AI Platform · python_agent

一个使用 Next.js 和 FastAPI 构建的 AI 应用平台。目前提供模型配置管理和服务状态检查。

## 本地启动

准备 Python 3.12、[uv](https://docs.astral.sh/uv/getting-started/installation/)、Node.js 22.13+（22.x）或 24.x，以及 npm。在仓库根目录打开两个终端。

**终端一 · 启动后端**

```bash
cd backend
uv sync --locked
uv run uvicorn app.main:app --reload
```

**终端二 · 启动前端**

```bash
cd frontend
npm ci
npm run dev
```

打开 [模型管理](http://localhost:3000/models) 或 [首页](http://localhost:3000/)。如果列表加载失败，先访问 [后端健康检查](http://127.0.0.1:8000/health)，再通过 [前端服务状态页](http://localhost:3000/health) 检查代理连接。

模型数据保存在后端进程内存中。重启服务或触发开发环境自动重载都会恢复初始数据。

## 开发指南

- [后端 README](backend/README.md) 介绍依赖管理、模型接口和请求示例。手动修改 `backend/pyproject.toml` 后，在 `backend/` 执行 `uv sync`，同步锁文件和虚拟环境。
- [前端 README](frontend/README.md) 介绍页面目录、Semi Design 组件和后端代理配置。新增和启停使用 JSON 请求体，详见[联调说明](frontend/README.md#联调说明)。
- [Swagger UI](http://127.0.0.1:8000/docs) 可在后端启动后直接测试接口。
