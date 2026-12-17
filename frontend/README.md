# AI Platform 前端

使用 Next.js 16 App Router、React 19、TypeScript 和 Semi Design。Axios 负责接口请求，页面通过 React Hooks 管理状态。

## 本地开发

建议使用 Node.js 22.13+（22.x）或 24 LTS 和 npm。首次运行时，在仓库根目录执行以下命令。

```bash
cd frontend
npm ci
npm run dev
```

打开 [模型管理](http://localhost:3000/)。如果端口被占用，以终端显示的地址为准。

首页通过 FastAPI 查询模型，支持按 ID 精确查询、按名称或 ID 搜索、按服务商和状态筛选、分页、新增、查看详情、启停及删除。刷新页面会重新查询后端。当前后端将模型保存在进程内存中，重启后会恢复初始数据。

另开终端按[后端说明](../backend/README.md)启动 FastAPI，再访问[服务状态](http://localhost:3000/health)检查连接。

## 联调说明

列表通过查询参数组合筛选。默认每页 10 条，关键词最多 100 个字符。`id` 和 `provider` 区分大小写并精确匹配。`keyword` 在名称或 ID 中查找子串，忽略大小写。清空筛选项后不会发送对应参数。

- 新增模型通过 JSON 请求体发送 `id`、`name`、`provider` 和 `enabled`。省略 `enabled` 时后端默认启用。模型 ID 不能包含空白字符或 `/`，表单还会拦截路径片段 `.` 和 `..`。
- 启停开关使用 `PATCH`，JSON 请求体为 `{"enabled":true}` 或 `{"enabled":false}`。成功后刷新列表和统计。
- 详情、新增和启停返回单个模型。列表响应中的 `items` 是当前页的模型数组，`total` 是筛选后的总数，`page` 和 `page_size` 表示当前页码和每页条数。
- 删除成功返回 204，无需解析响应体。

详见[后端请求示例](../backend/README.md#请求示例)。

## 路由和接口

| 用途 | 浏览器请求 | FastAPI 路径 |
| --- | --- | --- |
| 模型列表 | `GET /api/v1/models` | `/api/v1/models` |
| 新增模型 | `POST /api/v1/models` | `/api/v1/models` |
| 查看详情 | `GET /api/v1/models/{id}` | `/api/v1/models/{id}` |
| 启用或停用 | `PATCH /api/v1/models/{id}` | `/api/v1/models/{id}` |
| 删除模型 | `DELETE /api/v1/models/{id}` | `/api/v1/models/{id}` |
| `/health` 服务状态 | `GET /api/health` | `/health` |

`next.config.ts` 将接口请求转发到 `http://127.0.0.1:8000`。需要更换后端时，将 `.env.example` 复制为 `.env.local`，修改 `BACKEND_URL` 并重启开发服务。生产环境请在构建前设置该变量。

## 代码入口

- `src/app/layout.tsx` 定义全局布局，`src/app/page.tsx` 对应首页。新增页面时按路径创建目录和 `page.tsx`，例如 `src/app/agents/page.tsx` 对应 `/agents`。
- `src/api/client.ts` 配置 Axios 实例。请求路径已带有 `/api` 前缀，调用模型列表时使用 `/v1/models`。
- `src/api/models.ts` 封装模型接口。
- `src/app/models/page.tsx` 对应 `/models`，首页复用这个页面。使用 Semi Table 的受控分页，翻页时请求后端对应页。新增和详情分别使用 `add-model.tsx` 和 `model-detail.tsx` 中的 Semi 弹窗。
- 模型页面直接使用接口返回的 `items` 和 `total`，在页面内管理请求、筛选条件和统计。当前接口没有统计字段，刷新统计时会按需分批读取未筛选的模型。
- `src/app/health/page.tsx` 在页面内管理健康检查状态。需要跨页面共享同一份状态时再引入全局 Store。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务 |
| `npm run lint` | 执行 ESLint |
| `npm run typecheck` | 生成路由类型并检查 TypeScript |
| `npm run build` | 构建生产版本 |
| `npm start` | 启动已构建的生产版本 |
