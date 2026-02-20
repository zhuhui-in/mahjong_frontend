# 四人麻将前端架构说明

> 技术栈：npm + Vite + Vue 3 + Vant + 自定义状态管理。  
> 依据 `api_design.md` 与 `pages_and_component_plan.md` 设计，与后端 17 个 REST API 一一对应。  
> 目标平台：移动端浏览器。

---

## 一、技术栈与约定

| 项 | 选型 |
|----|------|
| 包管理 | npm |
| 构建工具 | Vite |
| 框架 | Vue 3 (Composition API + `<script setup>`) |
| UI 组件库 | Vant 4（移动端优先，触摸友好） |
| 状态管理 | 自定义（基于 `reactive` + 单例 Store，无 Vuex/Pinia） |
| 路由 | Vue Router 4 |
| HTTP | 原生 `fetch`，统一封装于 API 层 |
| 样式 | Vant 默认样式为主；按需 CSS 变量覆盖主题、Scoped CSS 补样式（无设计稿，不做 px→rem 转换） |

- **Base URL**：所有 API 以 `/api` 为前缀，通过 Vite `proxy` 或环境变量配置。
- **响应格式**：`{ code, msg, data }`，`code === 0` 为成功。
- **ID 格式**：`room_id`（rm_xxxxxxxx），`player_id`（pl_xxxxxxxx）。

---

## 二、项目目录结构（文件树）

```
mahjong_frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── main.ts                       # 入口：注册 Vant 按需引入等
│   ├── App.vue
│   ├── env.d.ts
│   ├── plugins/
│   │   └── vant.ts                   # Vant 全局配置、主题覆盖
│   │
│   ├── api/                          # API 请求层
│   │   ├── client.ts                 # 统一 HTTP 客户端
│   │   ├── types.ts                  # 请求/响应 TS 类型（与后端一致）
│   │   ├── room.ts                   # 房间模块 5 个接口
│   │   ├── game.ts                   # 游戏模块 11 个接口
│   │   └── player.ts                 # 玩家模块 1 个接口
│   │
│   ├── store/                        # 自定义状态管理
│   │   ├── index.ts                  # Store 单例入口、组合各模块
│   │   ├── types.ts                  # 状态相关 TS 类型
│   │   ├── room.ts                   # 房间状态模块
│   │   ├── game.ts                   # 游戏状态模块
│   │   └── player.ts                 # 玩家/会话状态模块
│   │
│   ├── composables/                  # 可复用逻辑（组合式函数）
│   │   ├── useGameStatusPolling.ts   # 轮询 /game/status
│   │   ├── useHeartbeat.ts           # 轮询 /player/heartbeat
│   │   ├── useLeaveRoom.ts           # 退出房间逻辑（API + 清状态 + 跳转）
│   │   └── useOperationValidation.ts # 操作合法性前端预校验
│   │
│   ├── router/
│   │   └── index.ts
│   │
│   ├── views/                        # 页面级组件（路由对应）
│   │   ├── HomeView.vue              # 游戏入口页
│   │   ├── RoomWaitView.vue          # 房间等待页
│   │   ├── GameView.vue              # 麻将对局主页面
│   │   ├── SettlementView.vue        # 本局结算页
│   │   └── ErrorView.vue             # 全局异常页（或嵌入各页）
│   │
│   ├── components/                   # 组件
│   │   ├── common/                   # 通用公共组件（基于 Vant 封装或直接使用 Vant）
│   │   │   ├── AppLayout.vue         # 布局容器（可含 SafeArea 等）
│   │   │   ├── AppCountdown.vue      # 倒计时（业务定制，可内用 van-count-down）
│   │   │   └── ...                   # 其余优先用 Vant 现成组件，见下文「Vant 与 common 对应」
│   │   │
│   │   └── mahjong/                 # 麻将业务组件
│   │       ├── room/
│   │       │   ├── RoomCreateForm.vue
│   │       │   ├── RoomJoinForm.vue
│   │       │   ├── RoomInfo.vue
│   │       │   ├── PlayerList.vue
│   │       │   └── ReadyControl.vue
│   │       ├── game/
│   │       │   ├── TableLayout.vue
│   │       │   ├── HandTiles.vue
│   │       │   ├── DiscardPile.vue
│   │       │   ├── ShowTiles.vue
│   │       │   ├── OperationButtons.vue
│   │       │   ├── TurnIndicator.vue
│   │       │   ├── KongPanel.vue
│   │       │   └── WinResultBanner.vue
│   │       └── settlement/
│   │           ├── SettlementSummary.vue
│   │           ├── ScoreChanges.vue
│   │           └── RoundActions.vue
│   │
│   ├── types/                        # 全局类型与常量
│   │   ├── index.ts                  # 统一导出
│   │   ├── tile.ts                   # 牌面类型、常量（1m~9m, 1p~9p, 1s~9s, 1z~7z）
│   │   ├── room.ts                   # 房间、玩家在房间内结构
│   │   └── game.ts                   # 游戏阶段、结算等
│   │
│   ├── assets/
│   │   ├── tiles/                    # 牌面 SVG（已有）
│   │   └── styles/
│   │       └── global.css
│   │
│   └── utils/
│       ├── tile.ts                   # 牌面工具（解析、排序、图片路径）
│       └── error.ts                  # 统一错误解析（code/msg）
│
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── package.json                     # 依赖含 vant；
├── .env.development
├── .env.production
├── api_design.md
├── pages_and_component_plan.md
└── architecture.md
```

---

## 三、Vant 使用约定

- **版本**：Vant 4（Vue 3）。
- **引入方式**：按需引入。推荐使用 `unplugin-vue-components` + `unplugin-auto-import`，在 `vite.config.ts` 中配置 `VantResolver`，模板中直接使用 `<van-button>` 等无需全局注册。
- **UI 来源**：无设计稿，**直接使用 Vant 默认组件样式**（按钮、输入框、弹窗、列表等）。Vant 已按移动端做适配，无需额外配置 rem 或 postcss-pxtorem；`index.html` 中保证 `<meta name="viewport" content="width=device-width, initial-scale=1">` 即可。
- **样式覆盖**：若需微调，通过 CSS 变量覆盖 Vant 主题（如主色、圆角），可在 `plugins/vant.ts` 或 `assets/styles/global.css` 中统一设置；业务组件内需定制时使用 Scoped CSS（可直接写 px，浏览器按设备渲染）。

### 3.1 Vant 与 common 组件对应关系

| 原 common 抽象 | 实现方式 |
|----------------|----------|
| AppButton | 直接使用 `<van-button>`，需禁用/加载态时用 `disabled`、`loading` |
| AppInput | 直接使用 `<van-field>`（昵称、房间号等输入） |
| AppToast | 使用 `showToast()`（成功/失败轻提示，对应 API 的 `msg`） |
| AppConfirmModal | 使用 `showConfirmDialog()`（如「是否退出房间」） |
| AppErrorModal | 使用 `showDialog()` 或 `showConfirmDialog()`（错误文案 + 确定/重试） |
| AppLoading | 使用 `<van-loading>` 或全屏 `<van-overlay>` + `<van-loading>` |
| AppEmpty | 使用 `<van-empty>`（空房间、无弃牌等占位） |
| AppLayout | 保留自定义 `AppLayout.vue`（SafeArea、上下栏占位等），内部可用 `<van-nav-bar>` 等 |
| AppCountdown | 保留或封装 `<van-count-down>`（操作倒计时） |

- **错误与提示**：API 层或 composable 中统一用 `showToast(msg)` / `showDialog({ message })` 展示错误，避免多处手写 DOM。
- **表单与列表**：房间内玩家列表可用 `<van-cell-group>` + `<van-cell>`；表单用 `<van-form>` + `<van-field>` 做校验与提交。

---

## 四、自定义状态管理设计

采用 **单例 Store + 多模块**：每个模块为 `reactive()` 对象，由 `store/index.ts` 组合并导出，供组件通过 `store.room`、`store.game`、`store.player` 访问。无 Vuex/Pinia 依赖。

### 4.1 Store 单例入口（`store/index.ts`）

- **职责**：创建并导出唯一 store 实例，聚合 room、game、player 子状态。
- **属性**（只读引用）：
  - `room`: RoomState
  - `game`: GameState
  - `player`: PlayerState
- **方法**：
  - `resetAll()`: 清空全部状态（退出/异常时调用）

### 4.2 房间状态模块（`store/room.ts`）

- **类型**：`RoomState`（reactive）。
- **属性**：
  - `roomId: string | null`
  - `hostId: string | null`
  - `roomStatus: 'waiting' | 'playing' | 'ended' | 'dissolved' | null`
  - `currentPlayerCount: number`
  - `maxPlayerCount: number`
  - `players: Array<{ player_id, player_name, is_ready }>`
- **方法**：
  - `setRoomInfo(payload)`: 根据 `/room/info` 或 join 返回的 room_info 写入。注意：join 返回的 room_info 不含 `host_id`、`room_status`，需调用 getRoomInfo 或轮询以补全。
  - `setPlayers(players)`: 更新玩家列表
  - `setReady(playerId, isReady)`: 更新某玩家准备状态
  - `reset()`: 清空房间状态

### 4.3 游戏状态模块（`store/game.ts`）

- **类型**：`GameState`（reactive）。
- **属性**：
  - `gameId: string | null`
  - `gameStatus: 'playing' | 'ended' | null`
  - `gamePhase: 'drawing' | 'discarding' | 'operation' | null`
  - `currentPlayerId: string | null`
  - `handTiles: string[]`           // 当前用户手牌
  - `showTiles: ShowTileEntry[]`    // 当前用户亮出的牌（吃碰杠）
  - `score: number`
  - `discardedTiles: Array<{ player_id, tile, timestamp }>`
  - `remainingCount: number`
  - `pendingOps: Array<{ action, player_id }>`
  - `otherPlayers: Array<{ player_id, player_name, hand_count, show_tiles, score }>`
  - `settlement: SettlementPayload | null`  // 本局结算缓存
- **方法**：
  - `setGameStatus(payload)`: 根据 `/game/status` 全量替换游戏状态（API 为 snake_case，store 可转为 camelCase）
  - `setSettlement(payload)`: 写入结算数据
  - `reset()`: 清空游戏状态。注意：`/game/reset` 返回的 `players` 仅含 `player_id`、`is_ready`，无 `player_name`，更新 store.room 时需与现有玩家列表合并或再拉取 room info。

### 4.4 玩家/会话状态模块（`store/player.ts`）

- **类型**：`PlayerState`（reactive）。
- **属性**：
  - `playerId: string | null`
  - `playerName: string | null`
  - `isHost: boolean`
  - `lastActiveTime: number | null`
  - `onlineStatus: 'online' | 'offline' | 'away' | null`
- **方法**：
  - `setSession(roomId, playerId, playerName, isHost)`: 登录/建房/加入后写入
  - `setHeartbeat(lastActiveTime, onlineStatus)`: 心跳返回后更新
  - `reset()`: 清空会话

---

## 五、API 层设计

### 5.1 统一 HTTP 客户端（`api/client.ts`）

- **类名**：`ApiClient`（单例或按需实例化）。
- **属性**：
  - `baseURL: string`（从 import.meta.env 读取）
- **方法**：
  - `async request<T>(method, path, body?): Promise<ApiResult<T>>`  
    统一处理：Content-Type、body 序列化、响应解析、`code !== 0` 时抛错或返回 `ApiResult`。
  - `get<T>(path, params?)`: 封装 GET + query。
  - `post<T>(path, body?)`: 封装 POST + JSON body。

- **类型**（可在 `api/types.ts`）：
  - `ApiResult<T> = { code: number, msg: string, data: T | null }`
  - 业务层只使用 `data`，错误由 client 或上层统一转为 toast/ErrorView。

### 5.2 房间 API（`api/room.ts`）

- **导出**：纯函数，内部调用 `ApiClient`。
- **方法与后端一一对应**：
  - `createRoom(player_name: string)` → POST `/api/room/create`
  - `joinRoom(room_id: string, player_name: string)` → POST `/api/room/join`
  - `getRoomInfo(room_id: string)` → GET `/api/room/info/:room_id`
  - `ready(room_id: string, player_id: string)` → POST `/api/room/ready`
  - `leaveRoom(room_id: string, player_id: string)` → POST `/api/room/leave`

### 5.3 游戏 API（`api/game.ts`）

- **方法与后端一一对应**：
  - `startGame(room_id, player_id)` → POST `/api/game/start`
  - `getGameStatus(game_id, player_id)` → GET `/api/game/status/:game_id?player_id=`
  - `draw(room_id, player_id)` → POST `/api/game/draw`
  - `discard(room_id, player_id, tile)` → POST `/api/game/discard`
  - `chow(room_id, player_id, target_tile, combine_tiles)` → POST `/api/game/chow`
  - `pong(room_id, player_id, target_tile?)` → POST `/api/game/pong`
  - `kong(room_id, player_id, kong_type, target_tile)` → POST `/api/game/kong`
  - `win(room_id, player_id, zi_mo?)` → POST `/api/game/win`
  - `pass(room_id, player_id, op_type)` → POST `/api/game/pass`
  - `getSettlement(game_id)` → GET `/api/game/settlement/:game_id`
  - `resetGame(room_id, player_id)` → POST `/api/game/reset`

### 5.4 玩家 API（`api/player.ts`）

- **方法**：
  - `heartbeat(room_id, player_id)` → POST `/api/player/heartbeat`

---

## 六、核心类与类型汇总

### 6.1 ApiClient（`api/client.ts`）

| 成员 | 类型 | 说明 |
|------|------|------|
| baseURL | string | 从 env 读取 |
| request(method, path, body?) | (method, path, body?) => Promise<ApiResult<T>> | 统一请求与错误形态 |
| get(path, params?) | 同上 | GET 封装 |
| post(path, body?) | 同上 | POST 封装 |

### 6.2 Store 模块（见第四节）

| 模块 | 主要属性 | 主要方法 |
|------|----------|----------|
| RoomState | roomId, hostId, roomStatus, players, currentPlayerCount, maxPlayerCount | setRoomInfo, setPlayers, setReady, reset |
| GameState | gameId, gameStatus, gamePhase, currentPlayerId, handTiles, showTiles, discardedTiles, pendingOps, otherPlayers, settlement | setGameStatus, setSettlement, reset |
| PlayerState | playerId, playerName, isHost, lastActiveTime, onlineStatus | setSession, setHeartbeat, reset |

### 6.3 Composables（组合式函数）

| 文件 | 返回值/方法 | 说明 |
|------|-------------|------|
| useGameStatusPolling | startPolling(), stopPolling(), lastUpdated | 轮询 `/game/status`，更新 store.game |
| useHeartbeat | start(), stop() | 轮询 `/player/heartbeat`，更新 store.player |
| useLeaveRoom | leaveAndRedirect() | 调 `/room/leave`，store.resetAll()，router.push('/') |
| useOperationValidation | canDiscard(tile), canChow(…), canPong(), canKong(…), canWin(ziMo) | 前端预校验，减少无效请求 |

---

## 七、路由与页面映射

| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | HomeView | 游戏入口，创建/加入房间 |
| `/room/:roomId` | RoomWaitView | 房间等待，准备/退出 |
| `/game/:gameId` | GameView | 对局主页面（game_id = room_id） |
| `/settlement/:gameId` | SettlementView | 本局结算，下一局/退出 |
| `/error` | ErrorView | 全局异常（可带 query 如 message、code） |

- 未登录态（无 `store.player.playerId`）访问 `/room`、`/game`、`/settlement` 可重定向到 `/`。
- 游戏结束后由前端根据 `game_status === 'ended'` 跳转至 `/settlement/:gameId`。

---

## 八、页面与子组件对应关系

| 页面 | 核心子组件（Vant + components/mahjong + common） |
|------|--------------------------------------------------|
| HomeView | RoomCreateForm, RoomJoinForm（内用 van-field、van-button）, van-button, 游戏说明（文案或简单组件） |
| RoomWaitView | RoomInfo, PlayerList（可用 van-cell-group / van-cell）, ReadyControl, 退出房间（van-button + showConfirmDialog）, showToast, van-loading |
| GameView | TableLayout, HandTiles, DiscardPile, ShowTiles, OperationButtons（van-button 组）, TurnIndicator, KongPanel, WinResultBanner, 玩家信息侧栏, AppCountdown / van-count-down, van-loading |
| SettlementView | SettlementSummary, ScoreChanges, RoundActions（下一局/退出 用 van-button） |
| ErrorView | 异常文案展示, van-button（重试/返回首页）；错误文案可用 showDialog 或本页内展示 |

- 上述「App*」已按第三节替换为 Vant 组件或 API（showToast / showConfirmDialog）；仅 **AppLayout**、**AppCountdown** 保留为项目内封装（可内用 Vant）。

---

## 九、数据流与接口绑定原则

1. **读状态**：页面/组件从 `store.room`、`store.game`、`store.player` 读取，保证单一数据源。
2. **写状态**：仅通过 API 返回结果调用 `store.room.setRoomInfo`、`store.game.setGameStatus` 等写入，不先写后请求。
3. **轮询**：在 RoomWaitView 只做房间信息轮询；在 GameView 挂载时 `useGameStatusPolling().startPolling()`，卸载时 `stopPolling()`；心跳在进入房间后统一 `useHeartbeat().start()`，离开房间时 `stop()`。
4. **操作与 API 一一对应**：摸牌/打牌/吃碰杠胡/放弃 均由 UI 触发 → composable 校验 → 调用对应 api/game 方法 → 成功后轮询或单次拉取 status 更新 store。
5. **错误**：ApiClient 或各 API 函数内统一解析 `code !== 0` 与 HTTP 4xx，通过 Vant 的 `showToast(msg)` / `showDialog({ message })` 或跳转 ErrorView 展示，并可选传入 `msg`、`code`。

---

## 十、类型定义要点（`types/` 与 `api/types.ts`）

- **牌面**：`TileCode = '1m'|'2m'|...|'9m'|'1p'|...|'9p'|'1s'|...|'9s'|'1z'|...|'7z'`；常量数组 `ALL_TILES`。
- **房间**：`RoomStatus`、`RoomInfo`、`PlayerInRoom`（player_id, player_name, is_ready）。
- **游戏**：`GamePhase`、`GameStatus`、`DiscardedEntry`、`PendingOp`、`SettlementPayload`、`ScoreChange` 等与 `api_design.md` 响应 body 一致。
- **API**：请求体、响应 `data` 的 interface 与后端文档一一对应，便于在 api/*.ts 和 store 中使用。

---

## 十一、构建与运行

- 安装依赖：`npm install`（含 `vant`）。
- 开发：`npm run dev`（Vite 开发服务器，建议配置 proxy 将 `/api` 转发后端）
- 构建：`npm run build`
- 预览：`npm run preview`

在 `vite.config.ts` 中配置 `server.proxy['/api']` 指向后端 Base URL，保证开发环境同源访问。

---

本架构满足：**npm + Vite + Vue 3 + Vant（移动端）+ 自定义状态管理**，并将 **项目目录、Vant 使用约定、Store 模块、API 层、核心类/方法/属性、路由、页面与组件对应关系** 与 `api_design.md`、`pages_and_component_plan.md` 对齐，可直接作为实现与代码规范的依据。

### 与参考文档对齐说明

- **API 与类型**：以 `api_design.md` 为准。本架构中 17 个接口、路径、请求/响应格式、ID 格式、`code === 0` 成功约定均与 api_design 一致；Store/类型字段名在前端采用 camelCase，与后端 snake_case 在接入层做转换即可。
- **页面与组件**：与 `pages_and_component_plan.md` 的页面划分及组件职责一致；**命名以本架构与 api_design 为准**。若 pages 文档中出现以下表述，以本架构为准：手牌字段为 `hand_tiles`（非 `self_hand_tiles`）；可执行操作由前端 `useOperationValidation` 与 `pending_ops` 推导，后端无 `can_operations` 字段；结算接口为 GET `/api/game/settlement/:game_id`（非 `/game/result`）；下一局为 POST `/api/game/reset`（非 `/game/restart`）。
