# AI Platform 后端服务

AI Platform 是一个 AI 应用平台。本服务目前提供两个 HTTP 接口，可查询服务名称、版本和简介，也可检查服务是否正常响应。

## 技术栈与 Python 版本

- **Python** 要求 3.12 及以上，本地开发推荐使用 `.python-version` 指定的 3.12。
- **FastAPI** 定义接口并自动生成 OpenAPI 规范和 Swagger UI 文档。
- **Uvicorn** 运行 FastAPI 应用，开发时支持自动重载。
- **uv** 根据 `pyproject.toml` 和 `uv.lock` 管理依赖与虚拟环境。

## 安装依赖

先安装 [uv](https://docs.astral.sh/uv/getting-started/installation/)，然后从仓库根目录执行以下命令。如果已经在 `backend` 目录中，可跳过第一行。

```bash
cd backend
uv sync --locked
```

首次运行时，uv 会在 `backend/.venv` 创建虚拟环境，并安装 `uv.lock` 中锁定的依赖。后续使用 `uv run` 即可，无需手动激活虚拟环境。

## 启动开发服务

在 `backend` 目录中执行以下命令启动服务。

```bash
uv run uvicorn app.main:app --reload
```

启动后，在浏览器中打开 [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)。看到以下响应就表示服务已正常启动。

```json
{
  "status": "ok",
  "service": "ai-platform-backend"
}
```

开发时保持终端运行。`--reload` 会在 Python 代码修改并保存后自动重启服务。按 `Ctrl+C` 可停止服务。

## 接口列表

| 方法 | 路径 | 用途 | 返回字段 |
| --- | --- | --- | --- |
| GET | [`/`](http://127.0.0.1:8000/) | 查询服务基本信息 | `name`、`version`、`description` |
| GET | [`/health`](http://127.0.0.1:8000/health) | 检查服务是否正常响应 | `status`、`service` |

## Swagger 接口文档

Swagger UI 地址为 [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)。

服务启动后，打开文档，展开要测试的接口，依次点击 **Try it out** 和 **Execute**，即可查看 HTTP 状态码和响应内容。
