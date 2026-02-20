# 四人麻将后端 REST API 文档

> 本文档以实际代码实现为准（`app/api/*.py`），如与旧版草稿有出入，以本文件为准。

---

## 一、通用约定

### Base URL
所有接口均以 `/api` 为前缀：
```
/api/room/*
/api/game/*
/api/player/*
```

### 请求格式
- POST 请求体：`Content-Type: application/json`
- GET 请求参数：URL query string 或路径参数（各接口说明中注明）

### 统一响应格式

**成功：**
```json
{
  "code": 0,
  "msg": "",
  "data": { ... }
}
```

**失败：**
```json
{
  "code": -1,
  "msg": "错误描述",
  "data": null
}
```

### HTTP 状态码

| 状态码 | 含义 |
|--------|------|
| 200 | 请求处理完成（含游戏逻辑报错，此时 `code=-1`） |
| 400 | 请求参数缺失或非法（如缺少必选字段、格式错误） |
| 403 | 权限不足（如非房主操作） |
| 404 | 资源不存在（如 room_id / game_id / player_id 不存在） |

### ID 格式
- `room_id`：`rm_xxxxxxxx`（8位十六进制，如 `rm_3a9f12c4`）
- `player_id`：`pl_xxxxxxxx`（8位十六进制，如 `pl_b7e201ff`）

---

## 二、房间模块（5个接口）

### 2.1 创建房间

```
POST /api/room/create
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `player_name` | string | ✅ | 创建者昵称 |

**响应 `data`：**
```json
{
  "room_id": "rm_3a9f12c4",
  "player_id": "pl_b7e201ff",
  "is_host": true
}
```

**错误：**
- `400` — 缺少 `player_name`

---

### 2.2 加入房间

```
POST /api/room/join
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 目标房间 ID |
| `player_name` | string | ✅ | 玩家昵称 |

**响应 `data`：**
```json
{
  "player_id": "pl_a1b2c3d4",
  "room_info": {
    "room_id": "rm_3a9f12c4",
    "current_player_count": 2,
    "max_player_count": 4,
    "players": [
      {"player_id": "pl_b7e201ff", "player_name": "Alice", "is_ready": false},
      {"player_id": "pl_a1b2c3d4", "player_name": "Bob",   "is_ready": false}
    ]
  }
}
```

**错误：**
- `400` — 缺少必选字段；或房间已满（`"room full"`）；或房间状态不是 `waiting`
- `404` — `room_id` 不存在

---

### 2.3 获取房间信息

```
GET /api/room/info/<room_id>
```

**路径参数：**

| 参数 | 说明 |
|------|------|
| `room_id` | 房间 ID |

**响应 `data`：**
```json
{
  "room_id": "rm_3a9f12c4",
  "current_player_count": 2,
  "max_player_count": 4,
  "host_id": "pl_b7e201ff",
  "players": [
    {"player_id": "pl_b7e201ff", "player_name": "Alice", "is_ready": false},
    {"player_id": "pl_a1b2c3d4", "player_name": "Bob",   "is_ready": false}
  ],
  "room_status": "waiting"
}
```

> `room_status` 枚举：`waiting` / `playing` / `ended` / `dissolved`

**错误：**
- `404` — `room_id` 不存在

---

### 2.4 玩家准备

```
POST /api/room/ready
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 房间 ID |
| `player_id` | string | ✅ | 玩家 ID |

**响应 `data`：**
```json
{
  "player_id": "pl_a1b2c3d4",
  "is_ready": true,
  "all_ready": false,
  "ready_player_count": 1,
  "total_player_count": 2
}
```

> `all_ready` 为 `true` 且 `total_player_count == 4` 时，房主可触发开局。

**错误：**
- `400` — 缺少必选字段
- `404` — `room_id` 或 `player_id` 不存在

---

### 2.5 退出房间

```
POST /api/room/leave
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 房间 ID |
| `player_id` | string | ✅ | 玩家 ID |

**响应 `data`：**
```json
{
  "room_id": "rm_3a9f12c4",
  "remaining_player_count": 1,
  "room_status": "waiting"
}
```

> 若最后一名玩家退出，房间自动销毁，`room_status` 返回 `"dissolved"`，且 `remaining_player_count` 为 `0`。

**错误：**
- `400` — 缺少必选字段；或 `player_id` 不在该房间中
- `404` — `room_id` 不存在

---

## 三、游戏模块（11个接口）

> 游戏的 `game_id` 与 `room_id` 相同。

### 3.1 开始游戏

```
POST /api/game/start
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID（必须是房主） |

**响应 `data`：**
```json
{
  "room_id": "rm_3a9f12c4",
  "game_status": "playing",
  "first_player_id": "pl_b7e201ff",
  "deal_result": {
    "pl_b7e201ff": 13,
    "pl_a1b2c3d4": 13,
    "pl_c3d4e5f6": 13,
    "pl_d4e5f6a7": 13
  },
  "deck_remaining": 84
}
```

**错误：**
- `400` — 缺少必选字段；或全员未准备；或游戏已在进行中
- `403` — 操作者不是房主
- `404` — `room_id` 不存在

---

### 3.2 获取游戏状态（核心轮询接口）

```
GET /api/game/status/<game_id>?player_id=<player_id>
```

**路径 + 查询参数：**

| 参数 | 位置 | 必选 | 说明 |
|------|------|------|------|
| `game_id` | 路径 | ✅ | 游戏 ID（= room_id） |
| `player_id` | query | ✅ | 请求玩家 ID |

**响应 `data`：**
```json
{
  "game_id": "rm_3a9f12c4",
  "game_status": "playing",
  "game_phase": "drawing",
  "current_player_id": "pl_b7e201ff",
  "hand_tiles": ["1m", "2m", "3m", "4p"],
  "show_tiles": [],
  "score": 100,
  "discarded_tiles": [
    {"player_id": "pl_b7e201ff", "tile": "5s", "timestamp": 1740000000}
  ],
  "remaining_count": 83,
  "pending_ops": [],
  "other_players": [
    {
      "player_id": "pl_a1b2c3d4",
      "player_name": "Bob",
      "hand_count": 13,
      "show_tiles": [],
      "score": 100
    }
  ]
}
```

> - `game_phase` 枚举：`drawing`（摸牌阶段）/ `discarding`（打牌阶段）/ `operation`（等待吃碰杠胡）
> - `hand_tiles` 仅返回请求者自己的手牌；其他玩家仅返回 `hand_count`
> - `pending_ops` 示例：`[{"action": "pong", "player_id": "pl_a1b2c3d4"}]`

**错误：**
- `400` — 缺少 `player_id` 查询参数
- `200` + `code=-1` — `player_id` 不在游戏中
- `404` — `game_id` 不存在

---

### 3.3 摸牌

```
POST /api/game/draw
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID |

**响应 `data`（成功）：**
```json
{
  "drawn_tile": "9s",
  "phase": "discarding",
  "current_player_id": "pl_b7e201ff"
}
```

**响应 `data`（荒牌，牌库耗尽）：**
```json
{
  "drawn_tile": null,
  "phase": "ended",
  "msg": "荒牌"
}
```

**错误（`200` + `code=-1`）：**
- 游戏未进行中 / 未轮到该玩家 / 当前阶段不可摸牌

**错误（`400`）：**
- 缺少必选字段

**错误（`404`）：**
- `room_id` 对应游戏不存在

---

### 3.4 打出牌

```
POST /api/game/discard
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID |
| `tile` | string | ✅ | 要打出的牌，如 `"5s"` |

**响应 `data`（无人可操作，直接进入下一玩家摸牌）：**
```json
{
  "phase": "drawing",
  "next_player_id": "pl_a1b2c3d4",
  "discarded": "5s"
}
```

**响应 `data`（有人可吃/碰/杠/胡）：**
```json
{
  "phase": "operation",
  "pending_ops": [
    {"action": "pong", "player_id": "pl_a1b2c3d4"},
    {"action": "chow", "player_id": "pl_c3d4e5f6"}
  ],
  "discarded": "5s"
}
```

**错误（`200` + `code=-1`）：**
- 未轮到该玩家 / 当前阶段不可打牌 / 手牌中无此牌

**错误（`400`）：**
- 缺少必选字段

---

### 3.5 吃牌

```
POST /api/game/chow
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID（只有下家可吃） |
| `target_tile` | string | ✅ | 要吃的牌（上家刚打出的那张） |
| `combine_tiles` | array(string, len=2) | ✅ | 手牌中配合吃牌的两张，如 `["2m","3m"]` |

> 后端将 `combine_tiles + [target_tile]` 合并成三张，校验是否构成合法顺子。

**响应 `data`：**
```json
{
  "action": "chow",
  "tiles": ["2m", "3m", "4m"],
  "current_player_id": "pl_a1b2c3d4"
}
```

**错误（`200` + `code=-1`）：**
- 无权吃牌 / 非法顺子 / 手牌中无所需牌 / 当前阶段不可吃牌

**错误（`400`）：**
- 缺少必选字段；或 `combine_tiles` 长度不为 2

---

### 3.6 碰牌

```
POST /api/game/pong
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID |
| `target_tile` | string | ❌ | 要碰的牌；不传则自动使用最后一张弃牌 |

**响应 `data`：**
```json
{
  "action": "pong",
  "tile": "3m",
  "current_player_id": "pl_a1b2c3d4"
}
```

**错误（`200` + `code=-1`）：**
- 无权碰牌 / 手牌不足两张相同 / 当前阶段不可碰牌

**错误（`400`）：**
- 缺少 `room_id` 或 `player_id`

---

### 3.7 杠牌

```
POST /api/game/kong
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID |
| `kong_type` | string | ✅ | 杠类型：`"ming"`（明杠）/ `"bu"`（补杠）/ `"an"`（暗杠） |
| `target_tile` | string | ✅ | 杠的牌面，如 `"6p"` |

> - `ming`：别人打出，我手牌有三张 → 需处于 `operation` 阶段且在 `pending_ops` 中
> - `bu`：已碰后摸到第四张 → 需处于 `discarding` 阶段且轮到自己
> - `an`：手牌四张相同 → 需处于 `discarding` 阶段且轮到自己

**响应 `data`：**
```json
{
  "action": "kong",
  "tile": "6p",
  "kong_type": "ming",
  "drawn_tile": "7s",
  "current_player_id": "pl_a1b2c3d4"
}
```

> 杠牌后自动补摸一张，`drawn_tile` 为补摸的牌（牌库耗尽时为 `null`）。

**错误（`200` + `code=-1`）：**
- `kong_type` 非法值 / 无权明杠 / 手牌不足 / 无对应碰牌可补杠

**错误（`400`）：**
- 缺少必选字段

---

### 3.8 胡牌

```
POST /api/game/win
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 胡牌玩家 ID |
| `zi_mo` | bool | ❌ | `true` = 自摸；`false` 或省略 = 点炮（须处于 `operation` 阶段） |

> 胡牌条件：手牌可分解为 **4 组面子（顺子/刻子）+ 1 对将牌**（即大众推倒胡规则）。

**响应 `data`：**
```json
{
  "win": true,
  "win_player_id": "pl_b7e201ff",
  "win_type": "zi_mo",
  "dian_pao_player_id": null,
  "settlement": {
    "win_player_id": "pl_b7e201ff",
    "win_type": "zi_mo",
    "dian_pao_player_id": null,
    "fan_shu": 2,
    "pai_xing": "ping_hu",
    "score_change": [
      {"player_id": "pl_b7e201ff", "delta": 12},
      {"player_id": "pl_a1b2c3d4", "delta": -4},
      {"player_id": "pl_c3d4e5f6", "delta": -4},
      {"player_id": "pl_d4e5f6a7", "delta": -4}
    ],
    "final_score": [
      {"player_id": "pl_b7e201ff", "score": 112},
      {"player_id": "pl_a1b2c3d4", "score": 96}
    ]
  }
}
```

**错误（`200` + `code=-1`）：**
- 不满足胡牌牌型 / 游戏未进行中 / 点炮时不在 `pending_ops` 中 / 非 `operation` 阶段点炮

**错误（`400`）：**
- 缺少 `room_id` 或 `player_id`

---

### 3.9 放弃操作

```
POST /api/game/pass
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID |
| `op_type` | string | ✅ | 放弃的操作类型：`"win"` / `"kong"` / `"pong"` / `"chow"` |

> 该玩家对应的 `op_type` 操作从 `pending_ops` 中移除。若 `pending_ops` 清空，自动推进至下一玩家的摸牌阶段。

**响应 `data`：**
```json
{
  "action": "pass",
  "op_type": "pong",
  "player_id": "pl_a1b2c3d4"
}
```

**错误（`200` + `code=-1`）：**
- 当前不处于 `operation` 阶段

**错误（`400`）：**
- 缺少必选字段

---

### 3.10 获取结算信息

```
GET /api/game/settlement/<game_id>
```

**路径参数：**

| 参数 | 说明 |
|------|------|
| `game_id` | 游戏 ID（= room_id） |

> 游戏结束（`game_status == "ended"`）且有玩家胡牌后可查。

**响应 `data`：**
```json
{
  "room_id": "rm_3a9f12c4",
  "round": 1,
  "settlement": {
    "win": true,
    "win_player_id": "pl_b7e201ff",
    "win_type": "dian_pao",
    "dian_pao_player_id": "pl_a1b2c3d4",
    "settlement": {
      "win_player_id": "pl_b7e201ff",
      "win_type": "dian_pao",
      "dian_pao_player_id": "pl_a1b2c3d4",
      "fan_shu": 2,
      "pai_xing": "ping_hu",
      "score_change": [
        {"player_id": "pl_b7e201ff", "delta": 4},
        {"player_id": "pl_a1b2c3d4", "delta": -4},
        {"player_id": "pl_c3d4e5f6", "delta": 0},
        {"player_id": "pl_d4e5f6a7", "delta": 0}
      ],
      "final_score": [
        {"player_id": "pl_b7e201ff", "score": 104},
        {"player_id": "pl_a1b2c3d4", "score": 96}
      ]
    }
  }
}
```

**错误：**
- `400` — 游戏尚未结束；或无结算信息（荒牌局）
- `404` — `game_id` 不存在

---

### 3.11 重置下一局

```
POST /api/game/reset
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 游戏/房间 ID |
| `player_id` | string | ✅ | 操作玩家 ID（必须是房主） |

**响应 `data`：**
```json
{
  "room_id": "rm_3a9f12c4",
  "next_round": 2,
  "room_status": "waiting",
  "players": [
    {"player_id": "pl_b7e201ff", "is_ready": false},
    {"player_id": "pl_a1b2c3d4", "is_ready": false},
    {"player_id": "pl_c3d4e5f6", "is_ready": false},
    {"player_id": "pl_d4e5f6a7", "is_ready": false}
  ]
}
```

> 重置后：手牌清空、准备状态重置、`room_status` 回到 `waiting`、局数 +1。玩家需重新准备后由房主触发下一局。

**错误：**
- `400` — 缺少必选字段
- `403` — 操作者不是房主
- `404` — `room_id` 或游戏不存在

---

## 四、玩家模块（1个接口）

### 4.1 心跳

```
POST /api/player/heartbeat
```

**请求体：**

| 字段 | 类型 | 必选 | 说明 |
|------|------|------|------|
| `room_id` | string | ✅ | 房间 ID |
| `player_id` | string | ✅ | 玩家 ID |

**响应 `data`：**
```json
{
  "player_id": "pl_a1b2c3d4",
  "last_active_time": 1740000010,
  "online_status": "online"
}
```

**错误：**
- `400` — 缺少必选字段
- `404` — `room_id` 或 `player_id` 不存在

---

## 五、牌面格式

| 花色 | 后缀 | 范围 | 示例 |
|------|------|------|------|
| 万子 | `m` | 1–9 | `"1m"` ~ `"9m"` |
| 筒子 | `p` | 1–9 | `"1p"` ~ `"9p"` |
| 条子 | `s` | 1–9 | `"1s"` ~ `"9s"` |
| 字牌 | `z` | 1–7 | `"1z"`东 `"2z"`南 `"3z"`西 `"4z"`北 `"5z"`中 `"6z"`发 `"7z"`白 |

---

## 六、典型游戏流程

```
1. POST /api/room/create          → 房主创建房间，获得 room_id + player_id
2. POST /api/room/join  ×3        → 其余3人加入，各获得 player_id
3. POST /api/room/ready ×4        → 全员准备
4. POST /api/game/start           → 房主开局，发牌，返回 first_player_id

── 循环（前端轮询 GET /api/game/status） ──
5. POST /api/game/draw            → 当前玩家摸牌
6. POST /api/game/discard         → 当前玩家打牌
   ├─ 无操作 → 下一玩家回到步骤 5
   └─ 有操作 (pending_ops) →
       POST /api/game/win  /chow /pong /kong   → 相应玩家操作
       POST /api/game/pass                     → 或放弃

7. POST /api/game/win（自摸）      → 游戏结束
── 循环结束 ──

8. GET  /api/game/settlement/<id>  → 查看结算
9. POST /api/game/reset            → 房主重置，进入下一局
```
