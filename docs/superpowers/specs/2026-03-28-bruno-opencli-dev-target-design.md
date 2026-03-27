# Bruno 开发态 OpenCLI 目标应用接入设计

**日期**: 2026-03-28

## 目标

将当前仓库中的 Bruno 开发态 Electron 应用改造成一个可被外部 OpenCLI 项目稳定连接和驱动的目标应用。

本阶段只覆盖开发态，不处理打包产物态。目标是让后续 AI 工具可以在代码调整后，自行启动 Bruno、连接其 CDP 调试端口、查看页面、执行真实 UI 交互，并据此完成自动化验证。

## 背景

OpenCLI 的 Electron 接入模式要求目标应用满足几个基础条件：

- 应用基于 Electron，或至少暴露可用的 Chrome DevTools Protocol（CDP）端点。
- 应用可以通过 `--remote-debugging-port=<port>` 启动。
- 自动化应尽量通过真实 UI 完成，而不是依赖内部 HTTP API。

OpenCLI 官方文档建议新接入的 Electron 目标应用优先围绕以下 5 个能力来设计外部适配器：

- `status`
- `dump`
- `read`
- `send`
- `new`

这 5 个能力并不要求 Bruno 仓库内部实现 adapter，但要求 Bruno 至少具备“稳定暴露、稳定连接、稳定识别主窗口”的基础，避免外部 adapter 每次都从脆弱的临时选择器和不确定的窗口状态开始。

## 范围

### 包含

1. 为 Bruno 开发态新增一个面向 OpenCLI 的启动入口。
2. 让该入口默认以 `9222` 端口暴露 Chromium CDP。
3. 为该入口提供独立的 Electron user-data 路径，尽量避免和普通开发实例互相干扰。
4. 保持 Bruno 主窗口成为外部 CDP 自动化的主要连接目标。
5. 补充仓库内文档，说明如何从外部 OpenCLI 项目连接 Bruno。

### 不包含

1. 在当前 Bruno 仓库中实现完整 OpenCLI adapter。
2. 为打包后的 Bruno 产物新增正式的 OpenCLI 启动模式。
3. 在 Bruno 内部增加专用测试 API、隐藏命令通道或绕过 UI 的验证接口。
4. 为所有界面统一补齐新的自动化专用标识体系，除非实现时发现缺少必要且非常轻量的稳定标识。

## 设计决策

### 1. 只做“目标应用侧接入”，不在 Bruno 仓库内实现 adapter

本次改造的目标是让 Bruno 成为一个可被外部 OpenCLI 项目连接的 Electron 目标应用，而不是把 OpenCLI 自身的 adapter 代码并入 Bruno 仓库。

原因：

- 用户明确希望“Bruno 暴露成可被外部 OpenCLI 项目连接的目标应用”。
- adapter 的职责是如何连接和操作 Bruno，而 Bruno 本身应只负责稳定暴露自动化表面。
- 这样可以把 Bruno 的应用职责和外部 OpenCLI 项目的自动化职责清晰分离。

### 2. 新增 `npm run dev:opencli`，不污染现有默认开发入口

新增一个专门的开发命令，例如 `npm run dev:opencli`，用于启动 web 开发服务并以 CDP 模式拉起 Electron。

原因：

- 这是对 AI 自动化最稳定的入口，后续验证不需要每次拼接临时参数。
- 普通 `npm run dev` 仍保持现有开发习惯，不强制所有开发者都打开调试端口。
- 比“只靠环境变量启用”更不容易漏配，也更适合脚本化复用。

### 3. 默认 CDP 端口固定为 `9222`

开发态 OpenCLI 入口默认使用 `9222` 暴露 CDP。

原因：

- 这是 Electron / Chromium 生态中常见的默认远程调试端口，外部工具和人工排查都容易记忆。
- Bruno 当前前端开发服务器使用的是 web 端口，和 CDP 端口属于不同层级，不构成直接冲突。
- 固定端口更适合后续 AI 自动化脚本复用。

同时保留通过环境变量覆盖端口的能力，例如 `BRUNO_CDP_PORT`，以便在端口占用时临时切换。

### 4. `dev:opencli` 使用独立 user-data 路径

OpenCLI 开发态启动入口应使用独立的 `ELECTRON_USER_DATA_PATH`。

原因：

- Bruno 当前 Electron 进程启用了单实例锁，复用默认 user-data 时，容易和日常开发中的 Bruno 实例互相争抢。
- 独立 user-data 可以降低缓存、窗口状态、扩展状态和本地数据库对自动化行为的污染。
- 后续 AI 验证希望尽量得到可重复的启动环境，而不是继承人工开发过程中的随机状态。

### 5. 不新增内部测试 API，继续走真实 UI 自动化

这次接入不引入 Bruno 内部专用测试接口，而是让外部 OpenCLI adapter 通过真实 UI 驱动 Bruno。

原因：

- 这与 OpenCLI 的 Electron 适配模式一致，能更真实地反映用户实际操作路径。
- 通过 CDP 驱动真实 UI，后续对页面查看、按钮点击、输入发送、创建新请求等验证路径更具代表性。
- 若直接引入内部测试 API，会把验证行为和真实用户路径分叉，降低后续自动化验证的可信度。

## 现有代码基础

### Electron 主进程

`packages/bruno-electron/src/index.js` 是 Bruno 桌面端主进程入口。当前它已经：

- 在开发态根据 `BRUNO_DEV_PORT` 加载 web 开发服务器地址。
- 支持通过 `ELECTRON_USER_DATA_PATH` 覆盖 `userData` 路径。
- 启用单实例锁。
- 创建并管理主窗口 `BrowserWindow`。

这些能力说明，本次不需要重构主进程架构，只需要在启动路径中增加对 CDP 场景的显式支持。

### 根目录开发脚本

`scripts/dev.js` 当前负责：

- 启动 `packages/bruno-app` 的 web dev server。
- 侦测其实际端口。
- 启动 `packages/bruno-electron` 的 Electron 进程，并把 `BRUNO_DEV_PORT` 传给它。

这说明最合理的切入点是沿用这一开发编排脚本，再为 OpenCLI 增加一条专用分支，而不是从零重写一套新的开发启动流程。

## 实施方案

### 1. 根目录新增 OpenCLI 开发命令

在根目录 `package.json` 中新增 `npm run dev:opencli`。

该命令的职责：

- 启动 Bruno web dev server。
- 在检测到 web 端口后，启动 Bruno Electron 开发进程。
- 为 Electron 进程注入：
  - `BRUNO_DEV_PORT`
  - `BRUNO_CDP_PORT=9222`（允许环境变量覆盖）
  - 独立的 `ELECTRON_USER_DATA_PATH`

### 2. 调整开发编排脚本，使其可复用普通开发和 OpenCLI 开发

优先方案是扩展 `scripts/dev.js`，让它能够区分普通开发模式和 OpenCLI 模式，而不是复制一个几乎相同的新脚本。

推荐方式：

- 由 `dev:opencli` 通过环境变量或参数告诉脚本当前是 OpenCLI 模式。
- `scripts/dev.js` 只在 OpenCLI 模式下注入额外环境变量和 Electron CLI 参数。

这样可以减少重复代码，也方便后续把产物态支持复用同样的开关逻辑。

### 3. Electron 开发启动命令支持 remote debugging

`packages/bruno-electron/package.json` 当前有：

- `dev`: `electron .`
- `debug`: `electron . --inspect=9229`

其中 `--inspect=9229` 是 Node inspector，不是 OpenCLI 所需的 Chromium CDP。

本次应补充一种可供开发编排脚本调用的 Electron 启动方式，使其能够带上：

- `--remote-debugging-port=9222`

是否通过新增 package script 或让根脚本直接调用 Electron 并传参，可以在实现时按最少改动选择，但结果必须确保外部能连接到 `http://127.0.0.1:9222`。

### 4. 主窗口识别与自动化稳定性

外部 OpenCLI adapter 的第一批能力会依赖以下路径：

- `status`: 确认 Bruno 主窗口和当前 URL 可达。
- `dump`: 导出 DOM 与辅助快照，识别真实容器。
- `read`: 读取当前可见上下文。
- `send`: 聚焦输入区域并执行真实输入。
- `new`: 新建请求、标签页或新的工作上下文。

因此 Bruno 目标应用至少应满足：

- CDP 暴露后，主窗口始终可被识别。
- 不因为 OpenCLI 启动模式而打开额外无关窗口。
- 主界面加载后，外部工具能稳定判断页面已进入 Bruno shell。

如果实现时发现 Bruno 主界面缺少足够稳定的 app-shell 标识，可以补一个非常轻量的稳定识别点，例如最外层容器上的固定属性。但本次不主动大范围引入自动化专用标记。

### 5. 输入区按受控编辑器对待

Bruno 前端存在 CodeMirror 类编辑器。对于后续外部 adapter 的 `send` 能力，应默认采用以下假设：

- 不能依赖简单的 `.value = ...` 修改输入内容。
- 应优先聚焦真实编辑区域。
- 应通过键盘事件、编辑器兼容输入、真实提交快捷键等方式驱动。

这属于外部 adapter 的实现责任，但 Bruno 侧至少不应在 OpenCLI 开发模式下改变这套真实交互链路。

## 文件边界

本次设计预计涉及以下文件：

### 必改

- `package.json`
- `scripts/dev.js`

### 按实现选择可能改动

- `packages/bruno-electron/package.json`
- `packages/bruno-electron/src/index.js`

### 文档

- `docs/superpowers/specs/2026-03-28-bruno-opencli-dev-target-design.md`
- 可补充一份面向使用者的接入说明文档，位置可在 `docs/` 下按现有结构选择

## 验证策略

### 1. 启动验证

执行新的 `npm run dev:opencli`，确认：

- web dev server 正常启动。
- Electron 正常打开 Bruno 主窗口。
- 没有因为单实例锁或 user-data 复用而立即退出。

### 2. CDP 连通性验证

确认 `9222` 端口已暴露可用的 Chromium 调试端点，外部工具可获取 targets 或页面列表。

### 3. 主窗口识别验证

确认连接到 CDP 后，能定位 Bruno 主窗口，而不是空白页、扩展页或非主界面页。

### 4. 基础交互可行性验证

至少验证外部自动化工具具备以下后续扩展前提：

- 能读取页面标题或 shell 级容器信息。
- 能查看当前可见界面。
- 能对现有带 `data-testid` 或 `aria-label` 的元素执行点击或定位。

本阶段不要求在 Bruno 仓库内完成完整 `status / dump / read / send / new` 命令，但要确保外部 adapter 后续具备实现这些命令的基础。

## 风险与控制

### 风险 1：误把 Node inspector 当作 OpenCLI 调试入口

控制方式：

- 明确区分 `--inspect` 与 `--remote-debugging-port`。
- 所有文档和脚本命名都以 OpenCLI / CDP 为中心，而不是复用含混的 `debug` 概念。

### 风险 2：单实例锁导致 OpenCLI 启动失败

控制方式：

- OpenCLI 开发入口使用独立 `ELECTRON_USER_DATA_PATH`。
- 启动脚本和文档明确说明不要复用普通开发实例。

### 风险 3：外部 CDP 连接到了错误页面

控制方式：

- 验证阶段显式检查页面标题、URL 和主界面容器。
- 必要时补最小识别标记，帮助 adapter 过滤目标页面。

### 风险 4：编辑器输入路径看似可写，实际不生效

控制方式：

- 设计上明确把 Bruno 的输入区视为受控编辑器。
- 后续 adapter 实现应基于真实聚焦和键盘输入，而不是简单 DOM 赋值。

## 后续扩展

本阶段稳定后，可以在外部 OpenCLI 项目中继续实现 Bruno adapter，优先补齐：

1. `status`
2. `dump`
3. `read`
4. `send`
5. `new`

之后再考虑：

- 面向打包产物态的启动说明
- 针对 Bruno 常用页面的更稳定读写策略
- 更高层的验证命令，例如打开集合、创建请求、发送请求、读取响应状态

## 结论

本次采用“Bruno 只作为 OpenCLI 的开发态目标应用暴露，不在仓库内实现 adapter”的方案。通过新增 `npm run dev:opencli`、固定 `9222` CDP 端口、隔离 user-data 路径，并确保主窗口能被外部自动化稳定识别，后续 AI 工具即可通过外部 OpenCLI 项目接管 Bruno 的页面查看与真实交互验证流程。
