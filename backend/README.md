# AI Platform 后端服务

服务入口为 `app/main.py`。模型管理接口在 `app/routers/models.py` 中定义，初始数据来自 `app/mocks/models.py`。数据只保存在进程内存中，重启或自动重载后会恢复初始值。

## 技术栈与 Python 版本

- **Python** 要求 3.12 及以上，本地开发推荐使用 `.python-version` 指定的 3.12。
- **FastAPI** 定义接口并自动生成 OpenAPI 规范和 Swagger UI 文档。
- **Pydantic 2** 在 `app/schemas/models.py` 中定义请求和响应模型。
- **Uvicorn** 运行 FastAPI 应用，开发时支持自动重载。
- **uv** 根据 `pyproject.toml` 和 `uv.lock` 管理依赖与虚拟环境。

## 安装依赖

先安装 [uv](https://docs.astral.sh/uv/getting-started/installation/)，然后从仓库根目录执行以下命令。如果已经在 `backend` 目录中，可跳过第一行。

```bash
cd backend
uv sync --locked
```

首次运行时，uv 会在 `backend/.venv` 创建虚拟环境，并安装 `uv.lock` 中锁定的依赖。后续使用 `uv run` 即可，无需手动激活虚拟环境。

## 更新依赖和 uv.lock

以下命令均在 `backend/` 目录执行。

| 场景 | 命令 |
| --- | --- |
| 首次拉取项目或 CI 安装依赖，锁文件过期时直接报错 | `uv sync --locked` |
| 手动修改了 `pyproject.toml`，同步锁文件和虚拟环境 | `uv sync` |
| 只更新锁文件 | `uv lock` |
| 检查锁文件是否与项目配置一致 | `uv lock --check` |
| 添加或移除依赖，同时更新项目配置、锁文件和环境 | `uv add 包名` / `uv remove 包名` |
| 主动升级到版本约束允许的最新版本并同步环境 | `uv sync --upgrade` |

依赖变更后，检查并一起提交 `pyproject.toml` 和 `uv.lock` 的相关改动。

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

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/` | 查询服务名称、版本和简介 |
| GET | `/health` | 检查服务是否正常响应 |
| GET | `/api/v1/models` | 分页查询，返回 `items`、`total`、`page`、`page_size` |
| GET | `/api/v1/models/{model_id}` | 按 ID 查询模型详情 |
| POST | `/api/v1/models` | 新增模型，成功返回 201 和创建的模型 |
| PATCH | `/api/v1/models/{model_id}` | 更新启用状态，成功返回 200 和更新后的模型 |
| DELETE | `/api/v1/models/{model_id}` | 删除模型，成功返回 204，无响应体 |

### 请求与响应模型

列表查询使用 `ModelQuery` 读取 URL 查询参数。新增和启停分别使用 `ModelCreate` 和 `ModelStatusUpdate` 读取 JSON 请求体。

详情、新增和启停成功时返回单个 `ModelResponse`。列表返回 `ModelListResponse`，其中 `items` 是当前页的模型数组，`total` 是符合筛选条件的总条数。没有匹配项时返回空数组。

```json
{
  "items": [
    { "id": "gpt-4o", "name": "GPT-4o", "provider": "openai", "enabled": true }
  ],
  "total": 1,
  "page": 1,
  "page_size": 10
}
```

列表查询支持组合使用以下可选参数。

| 参数 | 说明 |
| --- | --- |
| `id`、`provider` | 分别精确匹配模型标识和服务商，区分大小写 |
| `keyword` | 在名称或模型 ID 中匹配子串，忽略大小写，最长 100 个字符 |
| `enabled` | `true` 或 `false`，省略时包含两种状态 |
| `page` | 页码，从 1 开始，默认 1 |
| `page_size` | 每页 1 到 100 条，默认 10 |

## 请求示例

后端启动后可在新终端中依次执行。新增时 `id`、`name`、`provider` 均为必填字符串，不能全为空白。`id` 不能包含空白字符或 `/`。`enabled` 默认为 `true`。启停使用 `PATCH`，JSON 请求体中必须包含 `enabled`，传 `true` 启用，传 `false` 停用。

```bash
url=http://127.0.0.1:8000/api/v1/models

# 查询已启用的 OpenAI 模型
curl "$url?provider=openai&enabled=true&page=1&page_size=10"

# 新增并查看示例模型
curl -X POST "$url" -H 'Content-Type: application/json' \
  -d '{"id":"demo-model","name":"Demo","provider":"local","enabled":false}'
curl "$url/demo-model"

# 启用示例模型
curl -X PATCH "$url/demo-model" -H 'Content-Type: application/json' \
  -d '{"enabled":true}'

# 仅在上面的新增成功后删除该示例模型
curl -i -X DELETE "$url/demo-model"
```

查询详情、启停或删除不存在的模型返回 404，新增重复 ID 返回 409，参数校验失败返回 422。

## Swagger 接口文档

Swagger UI 地址为 [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)。

服务启动后，打开文档，展开要测试的接口，依次点击 **Try it out** 和 **Execute**，即可查看 HTTP 状态码和响应内容。
