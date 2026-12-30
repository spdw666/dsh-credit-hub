# 积分中枢 · DSH Credit Hub

[![Plugin CI](https://github.com/spdw666/dsh-credit-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/spdw666/dsh-credit-hub/actions/workflows/ci.yml)

**DSH 原生多平台账号、模型路由、错峰签到、事件通知与额度预测插件。** 当前正式发布版 **0.3.11**。

Native DSH account and model routing management with staggered check-ins, event notifications, and measured quota forecasts.

## 安装

使用 [GitHub Release](https://github.com/spdw666/dsh-credit-hub/releases/latest) 中的预构建包，无需在安装时重新构建前端：

```sh
dsh plugin add https://github.com/spdw666/dsh-credit-hub/releases/latest/download/dsh-credit-hub.tgz
```

也可通过 GitHub 源安装；仓库已提交 `lib/` 与引擎必要预构建文件：

```sh
dsh plugin add github:spdw666/dsh-credit-hub
```

本项目已被插件市场收录，市场条目使用同一稳定 tarball 地址。完整稳定 Release 更新该地址的新安装／显式重装目标；GitHub 提交、Release 资产、市场原生更新徽标与实际安装升级分别核验。

### 运行条件

- 宿主提供官方 `@deepseek-ai/*` 与 React，不打包或替换一份 DSH。
- 独立 worker 需要 **Node >=22.23.3 且支持 `node:sqlite`**；`package.json` 的 `engines.node` 已是 `>=22.23.3`，更低的 Node 会在安装阶段被拒绝，而不是装好后起不来。优先使用显式配置，其后检测现有 task runtime、DSH 自带独立 Node、PATH。每个候选会真实执行 SQLite 内存查询，Electron 命令包装器不当作独立 Node；没有合格候选时，错误信息会列出探测过的候选及其 Node 版本。
- 默认数据位于 DSH 用户目录的 `plugins/credit-hub`。可通过插件配置指定 `taskRoot`、`configFile`、`nodeExecutable`、`allowScheduler`。
- 部分平台另需其登录态、原生身份或独立运行资产。千问办公的特定编码链额外需要 **Python + cryptography + wasmtime**（可选）；缺少这些条件只影响该平台的编码能力，其他平台管理与其他账号不受影响。

## 使用入口

**DSH 设置 → 积分中枢**，包含账户、模型路由、签到任务、用量记录、接力策略、设置。具备主面板/侧栏能力的版本另有侧栏入口，早期版本使用设置入口。

模型提供方 ID 为 `credit-hub`。本插件拥有独立账号快照、SQLite、刷新缓存与日志，不依赖原 AI 积分网关服务；同一官方账号的额度、限流与令牌状态仍是共享上游状态。

## 主要功能

### 后装 Agent 自动发现

默认每 60 秒检查受支持客户端的已知登录位置。可解析的已登录格式会复制到插件独立目录，识别身份，建立账号/上游，再获取实际模型目录；新路由默认启用，可在账户页关闭。原客户端只读，既有账号开关与路由保持。同一身份更新、不同身份新增。新账号自动登记已核实的签到/每日额度任务，只有用户启用全局排程后才执行；既有账号的任务与禁用选择不覆盖。

候选包含 WorkBuddy、Trae、千问办公、ZCode、MiniMax、Qoder、CodeBuddy、CodeArts、Cline、LobsterAI、Loomy、小浣熊和 OpenCode 的已知版本路径。未安装、未登录、需要独立配置、已接入及目录失败分开呈现。加密 WorkBuddy、Qoder 原生身份、MiniMax lease、OpenCode 独立服务等条件未满足时不会伪装成已接通。SQLite/WAL 与 Trae 身份元数据纳入内容校验。

### 账号与模型

- 账号启用与模型调用资格分开控制；模型调用关闭不代表签到关闭。
- WorkBuddy 国内/国际 JSON、ZIP、workbuddy-switch JSON 先预览再确认导入，支持选择导出；不将此格式冒充所有平台通用格式。
- 模型目录、账号快照接入和真实调用成功分别记录。
- 接力保留完整 messages、tools、tool IDs/results 与输出预算，不为回退裁剪上下文。

### 显式删除与防重新导入

账号页提供确认删除。删除插件内账号、上游与路由引用，清理独占的插件自有凭据，不为这次删除新建含凭据的恢复备份。共享文件和原客户端目录保持不动；清理结果如有保留项会明确返回。

插件仅保留不含 token 的删除指纹，后台发现重复扫描或重启后不会自动重新导入同一已删除主体；客户端换成另一主体仍能接入。401／403 等认证错误不会自动认定封禁或自动删号。删除仅影响本插件，不修改独立 AI 积分网关项目。

### 错峰签到

每平台配置时间窗口、窗口内持久随机预约、启动补跑分散与全局并发上限。当天从未尝试项可以补跑；明确尚未提交的临时网络/限流失败按 retryMinutes 与官方退避提示重试。未确认、运行中与缺乏阶段证据的旧失败不因重启重放。Qoder 按官方 10:00 活动边界登记新窗口。自动/手动共享有界队列，同账号串行，支持“今日未签到”、单个/已选/全部补签。跨午夜及 DST 按真实时区时刻处理。

**新安装自动签到默认关闭**。用户在设置中启用排程后，启用选择持久化，后台自恢复或 DSH 下次启动继续执行；关闭排程仍立即生效。后台发现和版本检查不等于签到；启用排程、手动补签和任务执行是不同操作。

| 平台 | 自动任务与验收依据 |
| --- | --- |
| WorkBuddy / CodeBuddy / Qoder / 国内 Trae / MiniMax / CodeArts / LobsterAI | 官方活动状态 → 领取 → 再查官方已领取状态；活动未开放与登录失效单独提示 |
| Loomy | 每日 first-login 额度刷新，与同日日期、每日额度和余额交叉核验；不是宠物打工奖励 |
| 商汤小浣熊 | 登录奖励触发后核验当日官方积分账单；保留 observed 语义，不把已有余额算作新赚积分 |
| 千问办公 | 查询官方每日自动额度，不伪造主动签到 |
| ZCode | 仅官方当前提供的免费套餐领取，可能有交互验证；不是每天固定发放 |
| BigModel / Antigravity / NVIDIA / FreeAPI / Cline / OpenCode / 国际 Trae | 当前没有已核实的每日签到适配，不生成虚假成功记录 |

CodeArts 领取与确认分阶段处理；领取响应丢失后仅核查官方状态，已 CLAIMED 时只补确认。CodeArts 与小浣熊追加有界只读后验，不因返回延迟重复领取。LobsterAI 使用官方活动提供的 check_in 动作与实时活动版本。领取前发现登录失效时保留 action_required 提示，并按 retryMinutes 间隔重新核验登录态；客户端重新登录被发现后，后续核验可恢复正常执行。领取后出现不明结果则保持 uncertain，不进入该重试路径。

### 事件 → 通知出口

签到失败、凭据 N 天内过期、余额低于阈值、接力触发、连续三次最终请求失败、版本更新，可映射到 DSH 内通知或通用 Webhook/IM 接收器。事件使用固定脱敏摘要、持久队列、去重与有限重试，不外发 token、原始账号身份或完整上游错误正文。

DSH 隐藏/失焦时保留通知，聚焦显示后确认；这是应用内通知，不冒充操作系统推送。Webhook 以 2xx 确认通用 JSON 信封接收，特定 IM 厂商业务码由接收器转换。Webhook 地址/请求头只存本地私有设置，普通快照不返回这些值。

### 额度 burn-down 与预留建议

按最近七天同单位计费数据，或可比较的余额净下降，计算消耗速度、预计耗尽时间和逐账号预留建议：

```text
预计耗尽小时 = 当前同单位余额 / 每小时可测消耗
建议预留 = 每小时消耗 × 距下次签到/续费小时 × 安全系数
建议比例 = 建议预留 / 已知总额度 × 100%
```

默认安全系数 1.25，可逐账号填写续费/补充时间。至少三个有效样本和 24 小时测量跨度；缺测不填零、Token 不换算积分、充值上升不算负消费、陈旧/过期余额不输出精确耗尽时间。显示覆盖率、来源和假设，不冒充完整官方账单。单账号建议不自动覆盖全局接力阈值，超过原引擎 50% 比例上限会明确提示。

### 版本提醒

默认每小时检测 `repository` 对应的 GitHub `package.json.version`，也支持 HTTPS 清单/npm 元数据。发现更高版本进入事件出口，不后台覆盖运行代码；仓库版本提示本身不证明 Release 安装包已经就绪，也不证明市场已收录。

正式更新需要递增版本、构建并发布带有同名 `dsh-credit-hub.tgz` 的完整 GitHub Release，稳定 latest 链接随后供新安装或显式重新安装取得新包。市场的更新徽标取决于市场客户端对安装来源的支持，不与本插件的版本提醒混为一谈；当前 dshmarket 的 tarball URL 安装不走 GitHub Release 自动版本比较。`link:` 开发安装由本地源码控制，不冒充市场安装。仅 push 同版本代码不等于发版。

## 界面示例

以下是实际 React 管理页和独立引擎使用 **SAMPLE 测试数据**的截图，不是任何用户真实账号：

![账号管理](docs/screenshots/accounts-sample.png)

![额度预测](docs/screenshots/forecast-sample.png)

## 排查：插件显示「未运行」
DSH 插件页对 `dsh-credit-hub` 显示「未运行」时，实际只有两类原因，互不重叠，按顺序查两分钟能定位：

1. **宿主版本不在审计范围**。本插件只声明经过实测的宿主版本（当前 54 个官方 tag，0.1.0-rc.7 到 0.4.0-rc.2）。DSH 升级后页面会把插件声明的完整版本列表打印出来并提示不兼容 —— 这说明是版本问题，把插件升到适配新宿主的那一版即可，每个 Release 说明都写明它适配的 DSH 版本。
2. **profile 的 `cordis.patch.yml` 里有重复的禁用条目**。同一个 `id: dsh-credit-hub` 如果出现两次，后一条 `disabled: true` 会覆盖前面 `DSH_CREDIT_HUB_BEGIN/END` 之间的 `disabled: false`。查法：`grep -n -A2 "id: dsh-credit-hub" <profile>/cordis.patch.yml`，只应保留 BEGIN/END 之间那一条。

区分的判据是日志而不是猜：看 `runtime/logs/credit-hub-worker.log` 最后一条 `READY`／`STOPPED` 的时间。若它停在很久以前、而 DSH 最近刚启动过，说明插件根本没被加载（原因 2）；若日志里有紧跟启动时间的失败原因，按那条错误处理。

## 本地 HTTP 边界

插件的 worker 在 `127.0.0.1` 上起一个随机端口，只给宿主与本机管理面用。这个边界是**有意设计并逐条测过**的，不是默认值：

- **跨源浏览器页面拿不到任何东西**。任何 `Origin` 与自身不符的请求在路由之前就返回 403 `origin_rejected` —— 包括**带着泄露的 key** 的请求，因为 Origin 检查在校验凭据之前。这条挡住了「浏览器里打开的网页偷偷调本地端口」这一整类攻击。
- **伪造 `Host` 头同样被拒**（403 `host_rejected`），避免 DNS 重绑定把请求指到本机。
- **未鉴权的暴露面只有两处**：`/health`（只返回存活与版本）与静态外壳 `/`、`/app.js`、`/styles.css`（一个登录表单，不含任何账号数据）。外壳带 `frame-ancestors 'none'`（不可被别的源用 iframe 嵌入）与 `connect-src 'self'`。
- 其余全部需要 Bearer：管理面用每次启动随机生成的 adminKey，推理面用单独的 apiKey；两者互不通用。

对应的断言在 `engine/tests/browser-boundary.test.mjs`，用真实 HTTP 服务器跑，不是 mock。任何让上面某条失效的改动都会让测试变红。

## 兼容证据

已审计 54 个已知官方 tag（0.1.0-rc.7～0.4.0-rc.2）的源码/API，并逐版执行真实 Typert、LLM、PiAiAdapter 模块契约，保留旧 stream 与新版 snapshot/prepare 分支。13 个早期 tag 使用设置页入口。

这不是 54 个完整历史桌面安装验收。0.2.2-rc.2 已执行固定 tag 官方模块契约：与 rc.1 相比导出面只增不减——llm 66→68（新增 `LLM_FAILURE_CODES`、`RETRY_CODE_CHOICES`），typert 16、cordis 26 不变，llm-pi-ai 适配器入口仍导出 `PiAiAdapter`（源码仅多一处 debug 级 `onThinkingOmitted` 日志），18 项审计接缝全部为真。0.2.2-rc.3 同样执行了固定 tag 官方模块契约：未改任何 llm／typert／适配器源码，66 个 llm、16 个 typert 导出与 18 项审计接缝同 rc.2 一致，已用固定 tag 的真实 Typert、LLM、PiAiAdapter 契约复核（context 1000000、retry 1、工具定义与 64000 token 预算均保留）。rc.3 唯一的客户端契约增量是新增 `sidebar.session.action` 槽位（kind `hoc`、scope root）及其 `SidebarSessionActionOwnerProps`，并给 `SidebarFooterActionOwnerProps` 增加 `wide` 字段；本插件占用的 keyed `main`、list `sidebar.panellist`、list `settings.section` 三者契约未变，故客户端代码零改动。 rc.2 与 rc.1 共用同一套 vendor 依赖（cordis 4.1.0、schemastery 3.19.0、pi-ai 1.3.0），开发 SDK 按宿主版本分别锁定，不跨版本复用。rc.5 曾以本机现装官方运行层启动独立空白 Host 完成注册与心跳验收；此项不冒充原用户窗口激活。历史完整桌面验收为 0.2.1-rc.2。0.2.2-rc.4 与 rc.5 同样执行了固定 tag 官方模块契约：25 条官方源码路径 sha256 与 rc.3 逐一相同（llm／typert／llm-pi-ai 三份源码字节未变），18 项审计接缝与 sidebar 槽位契约不变，vendor mix 仍为 4.1.0／3.19.0／1.1.0／1.3.0 → 客户端与适配器代码零改动。0.2.3 与 0.3.0 都是新线：0.3.0-rc.1 把 cordis／schemastery 从 `4.2.0-alpha.*`／`3.20.0-alpha.*` 提到稳定版 `4.2.0`／`3.20.0`，并把 pi-ai 从 `^1.3.0` 提到 `^1.9.0`；llm／typert 导出面 66／16 与 alpha 线一致，18 项审计接缝与三个客户端槽位契约全部未变 → 适配器与客户端代码仍零改动。0.2.3-alpha.2 是 alpha 线：llm／typert／适配器源码重写后**删除了 `assertUsableApiKey`、`normalizeApiKey`、`recordKeyFor` 三个导出**（llm 68→66、llm-pi-ai 7→6），本插件不引用它们；cordis 升到 4.2.0-alpha.1、schemastery 3.20.0-alpha.1、loader 1.2.0-alpha.1，宿主 `engines.node` 抬到 `^24.22.3 || >=26.13.1`。已用**宿主真实安装包**实测本插件实际依赖面（resolveRetryPolicy／attributionHeaders／TypertRemoteService／Remote／PiAiAdapter 全链路，context 1000000、retry 1、maxTokens 64000）通过。未来版本按能力检测，不预先声称已实测。公开矩阵位于 `test-fixtures/compatibility-matrix.json`。

0.4.0 线五个 tag（alpha.1/alpha.2/alpha.3/rc.1/rc.2）各自用同 tag 官方源码（typert/protocol、llm、llm-pi-ai 适配器）编译，并用该 tag 声明的 cordis（4.2.2-alpha.3、4.2.2-alpha.4、4.3.0）跑同一套五缝契约：TypertRemoteService/Remote、resolveRetryPolicy、attributionHeaders、PiAiAdapter listModels/resolveModel/providerRetryPolicy/stream（context 1000000、retry 1、64000 token、请求未改动）全部 PASS。rc.1/rc.2 的 vendor 组合为 cordis 4.3.0／schemastery 3.21.0／loader 1.3.0／pi-ai ^1.11.0；本插件占用的三处槽位契约不变。0.4.0 线还暴露并修复了一处真实回归：cordis 4.2.2-alpha/4.3.0 去掉了 `ctx.on(name, listener, options)` 第三参数的布尔简写，原来的 `true` 不再前置注册；`plugin/retry-metadata.mjs` 及其 `engine/bundle` 副本改为 `{prepend: true}`。

## 开发

### 后台守护（0.2.3）

插件加载后由 DSH 宿主启动并守护独立 worker；最初一次 worker 启动失败也会重试。宿主每 5 秒发送一次本地 IPC 心跳，单次期限 3 秒，连续 3 次失败后回收旧进程并重建；进程退出或 IPC 断开也会进入恢复。心跳不调用上游模型或签到接口，只证明本地事件循环与 IPC 有响应。

重启采用 0.5–30 秒指数退避与 20% 抖动；5 分钟内达到 5 次重启后冷却 60 秒再试。恢复时先确认旧进程退出，同一宿主控制器不重叠启动；宿主从长暂停恢复时有 15 秒观察宽限。正常关闭 DSH、禁用插件时停止守护并退出子进程，不额外安装系统服务。

每次新的生成调用先等待后台就绪（最多 10 秒，可取消）；新 generation 会刷新模型目录、回环地址、私有密钥与请求策略，旧代迟到目录不覆盖新状态。旧 prepared call 返回可识别的 503，调用方重新准备；已经发出的生成、已输出部分内容的流或管理动作不自动重放。上游 429、额度不足与普通业务请求超时不触发健康后台重启。

宿主快照中的 `worker.status/generation/restarts/heartbeatMisses/lastHeartbeatAt/nextRetryAt` 提供恢复状态。该机制适用于 DSH 宿主仍运行时；DSH 宿主退出、系统休眠或上游平台自身故障有各自的生命周期，不宣称无间断连接。GitHub Release 与插件市场收录是独立状态；更新已有安装需要版本递增和完整的新 Release，单纯 push 不等于发版。

```sh
npm ci --legacy-peer-deps
npm run sdk:install
npm run build
npm test
npm run test:engine
npm run verify
```

`sdk:install` 只用于开发/CI，默认安装锁定的 0.4.0-rc.2 官方 SDK；设置 CREDIT_HUB_TEST_DSH_VERSION=0.3.0-rc.3／0.3.0-rc.1／0.2.3-alpha.4／0.2.2-rc.5（或更早）可回归上一宿主版本。每个宿主版本的 vendor 依赖（cordis／schemastery／loader／pi-ai）各自精确锁定，不跨版本借用。CI 对 rc.2／rc.3／rc.5／0.2.2-rc.1／rc.2／rc.3／rc.4／rc.5／0.2.3-alpha.2／alpha.3／alpha.4／0.3.0-alpha.1／rc.1／rc.2／rc.3／rc.4 分别构建、测试和打包，其中 0.2.2 线五版跑 Node 24.21.0（`engines.node` 均为 `>=24.9.0`），0.2.3 起八版跑 Node 24.22.3（`engines.node` 为 `^24.22.3 || >=26.13.1`），旧版仍跑 Node 22.23.3；生产宿主提供这些接口。Qwen 离线编码测试可设置 `CREDIT_HUB_TEST_PYTHON` 为装有 cryptography/wasmtime 的 Python；未配置的额外平台测试会明确跳过。CI 会安装这些依赖并执行。

`lib/client.js` 使用官方 `__ModuleLoader__`、slots 与 Connection RPC/Typert，无 iframe。发布包保留预构建客户端和 vendor 核心。构建/测试不需要真实账号或上游生成。

## 派生与许可证

独立包名 `dsh-credit-hub`，并非覆盖原项目。引擎派生自 [spdw666/multi-agent-checkin-dsh](https://github.com/spdw666/multi-agent-checkin-dsh) 0.6.0 的 MIT 核心；原生 UI、隔离 worker、发现/通知/预测/调度与兼容集成为本项目实现。保留原许可证和第三方归属，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)、`engine/THIRD_PARTY_NOTICES.md` 与 vendor 许可证。

MIT. See [LICENSE](LICENSE).

### ZCode 全权益模型标准代理

0.2.5 将 ZCode 模型转发接入固定版本的标准 OpenAI 代理链，按当前账号官方权益目录导入，而不是把参考兼容表当成可用模型。2026-10-24 核验目录为 `glm-5.3` 与 `glm-5.3-flash`；两者元数据为 1M 上下文、128000 输出、low/high/max 强制思考。原始消息、完整工具定义与工具结果均保留。

ZCode 需另有 Bun、Git 和当前原生登录态；运行层安装在插件私有 dataDir，不复用其他网关的进程、key 或数据。完整安装与诊断见 [ZCode 说明](docs/zcode.md)。固定第三方运行层采用 CC-BY-NC-SA-4.0，完整许可与修改说明见 `integrations/zcode-standard-proxy/`，不纳入本项目 MIT 许可。

官方 3012 与本地冷却分开标记，本地拦截不计为已请求官方；不自动重发或换供应。升级保留现有账号、删除指纹、路由开关及 DSH 默认模型。
