# 🎴 前台培训记忆游戏 - 取餐码 × 优惠券配对

> 基于 Phaser 3 的轻量卡牌翻面记忆配对游戏，专为前台员工培训设计，解决「取餐码 8846」与「抖音 7 折券」混淆问题。

---

## ✨ 核心特性

| 功能模块 | 说明 |
|---------|------|
| 🎮 **配对玩法** | 8×4 网格卡牌翻面，属于同一 Mock 订单的两张卡消除 |
| 🔥 **连击系统** | 连续 3 次以上配对成功 → 加分倍率 + 翻面动画加速 |
| ❌ **错误提示** | 配对失败 → 扣步数 + 展示订单信息 + 关联提示 |
| 🎨 **三套主题** | 经典商务 / 温馨暖橙 / 赛博霓虹（仅换色与图标） |
| 📋 **关卡配置** | 纯 JSON 驱动，含 JSON Schema 校验规范 |
| 🐳 **Docker 部署** | docker-compose 一键启动，无需配置环境 |
| 📊 **难度曲线** | 3 档难度：入门 → 进阶 → 高峰实战 |

---

## 🚀 快速开始

### 方式一：Docker Compose 一键启动（推荐）

```bash
# 生产模式 - 启动 Nginx 静态服务，访问 http://localhost:8080
docker-compose up -d

# 开发模式 - 启动 Webpack DevServer 带热重载，访问 http://localhost:3000
docker-compose --profile dev up dev-server

# 停止并清理
docker-compose down
```

### 方式二：本地 Node.js 开发

```bash
# 安装依赖
npm install

# 启动开发服务器（热重载）
npm start
# 或
npm run dev

# 生产构建（输出到 dist/）
npm run build

# 本地预览构建产物
npm run serve
```

---

## 🎯 游戏规则

### 基础玩法
1. 点击卡牌翻开，正面展示「取餐码数字」或「优惠券图标」
2. 同时翻开 2 张卡：
   - ✅ **配对成功**：两张卡属于同一 Mock 订单 → 消除 + 得分
   - ❌ **配对失败**：两张卡不属于同一订单 → 扣步数 + 显示提示
3. 在 **步数限制** 内清空所有卡牌即为胜利

### 配对判定逻辑
```
同订单配对条件：
├── pairId 完全相同（订单归属）
└── 卡牌索引不同（不能是同一张卡）

常见易混淆（故意设计的干扰项）：
├── 取餐码 8846 ≠ 抖音券 7 折（核心训练目标）
├── 相同数字不同排列（8846 vs 4688 vs 6884）
├── 相同品牌不同订单
└── 跨品牌但相似的卡面
```

### 连击系统
| 连续配对次数 | 效果 |
|------------|------|
| 1-2 次 | 基础分 × 1 |
| ≥ 3 次（达成连击） | 基础分 × 1.5，翻面加速 15ms |
| 每多 1 连击 | 额外 +0.5 倍率，翻面再加速 15ms |
| 上限 | 最高倍率 × 3，最短翻面 120ms |
| 断连 | 配对失败 → 连击归零，动画速度恢复默认 |

### 分数计算
```
单对得分 = baseScore × (1 + max(0, comboCount - 2) × 0.5)

胜利结算奖励：
剩余步数奖励 = (maxMoves - movesUsed) × 20
最终得分 = Σ单对得分 + 剩余步数奖励
```

---

## 📋 关卡 JSON 配置规范

### 路径说明
```
src/data/
├── level-schema.json        # JSON Schema 校验文件
├── themes.json              # 主题皮肤配置
└── levels/                  # 关卡配置目录
    ├── level-001-easy-8x4.json
    ├── level-002-medium-8x4.json
    └── level-003-hard-8x4.json
```

### JSON Schema 概览
完整 Schema：[`src/data/level-schema.json`](src/data/level-schema.json)

```jsonc
{
  // 关卡元信息
  "levelId": "L001",                     // 唯一标识（字符串）
  "levelName": "入门训练",               // 显示名称
  "difficulty": "easy",                  // easy | medium | hard

  // 网格配置（推荐 8×4）
  "gridSize": { "cols": 8, "rows": 4 },  // cols×rows 必须等于 pairs.length × 2

  // 玩法参数
  "maxMoves": 40,                        // 最大步数限制
  "comboBonusThreshold": 3,              // 连击阈值（默认 3）
  "baseScore": 100,                      // 单对基础分
  "errorPenalty": 1,                     // 错误扣步数（除1步基础外额外扣除）

  // 配对组（8×4网格 = 16对）
  "pairs": [
    {
      "pairId": "P001",                  // 配对组唯一ID
      "orderInfo": {                     // Mock 订单信息（错误提示用）
        "orderNo": "KD2026061400001",
        "customerName": "张先生",
        "storeName": "肯德基(人民广场店)",
        "orderTime": "11:32",
        "items": [
          { "name": "香辣鸡腿堡套餐", "qty": 1 }
        ]
      },
      "cards": [                         // 必须 2 张
        {
          "cardType": "pickupCode",      // pickupCode（取餐码）| coupon（优惠券）
          "content": "8846",             // 卡面显示文字
          "brand": "kfc",                // kfc | mcdonalds | wallace
          "hint": "取餐码 8846"          // 错误时的关联提示文字
        },
        {
          "cardType": "coupon",
          "content": "V金抵扣",
          "brand": "kfc",
          "couponType": "vGold",         // vGold | mcGold | superMember | douyin7
          "hint": "肯德基 V 金订单"
        }
      ]
    }
  ]
}
```

### 字段枚举值速查

| 字段 | 合法值 |
|-----|-------|
| `difficulty` | `easy` / `medium` / `hard` |
| `cardType` | `pickupCode`（取餐码数字）/ `coupon`（优惠券） |
| `brand` | `kfc` / `mcdonalds` / `wallace` |
| `couponType` | `vGold`（♛ KFC V金）/ `mcGold`（👑 麦金）/ `superMember`（⭐ 超会）/ `douyin7`（🎵 抖音7折） |

### 自定义新关卡步骤
1. 复制 `level-001-easy-8x4.json` 改名为 `level-004-custom-8x4.json`
2. 修改 `levelId`、`levelName`、`difficulty`
3. 根据难度调整 `maxMoves`、`baseScore`、`errorPenalty`
4. 重写 `pairs` 数组，确保 `pairs.length × 2 = cols × rows`
5. 启动游戏后自动加载（`LevelManager` 按文件名顺序扫描）

---

## 📈 难度曲线设计建议

### 三档难度参数推荐

| 参数 | 简单 Easy | 中等 Medium | 困难 Hard |
|-----|----------|-----------|----------|
| 网格 | 8×4 (16对) | 8×4 (16对) | 8×4 (16对) |
| `maxMoves` | 38 ~ 42 | 30 ~ 34 | 24 ~ 28 |
| `baseScore` | 100 | 150 | 200 |
| `errorPenalty` | 1 | 2 | 3 |
| 8846/抖音券出现频率 | 低 (2~3次) | 中 (4~6次) | 高 (8次以上) |
| 数字相似干扰项 | 无 | 少量 (2对) | 大量 (5对+) |
| 跨品牌干扰 | 无 | 2对 | 5对+ |

### 难度进阶路径（建议培训周期 2 周）

```
第 1-2 天：入门训练 (Easy)
├── 目标：熟悉玩法、建立配对直觉
├── 指标：3局内至少1局通关，平均得分 > 1800
│
第 3-5 天：进阶挑战 (Medium)
├── 目标：能区分 8846 与抖音 7 折券
├── 指标：5局内至少3局通关，8846配对错误率 < 20%
│
第 6-9 天：高峰实战 (Hard)
├── 目标：高压下保持判断正确率
├── 指标：5局内至少2局通关，平均效率 > 65%
│
第 10-14 天：混合训练（每关随机轮换）
└── 目标：建立肌肉记忆，正确率 > 85%
```

### 关键混淆项设计（Hard 关卡专用）

```javascript
// 1. 同一取餐码出现在3个品牌中
// pairId: P001 (KFC 8846 + V金)
// pairId: P002 (McDonald 8846 + 麦金)
// pairId: P003 (Wallace 8846 + 超会)

// 2. 数字排列组合陷阱
8846, 8864, 8486, 8468, 8684, 8648, 6884, ...

// 3. 跨品牌相似券
同一 couponType (douyin7) 出现在 3 个品牌，
品牌条颜色区分但图案一致。

// 4. 订单信息极度相似
仅 orderNo 后几位或时间不同，考验细节分辨力。
```

---

## 🎨 主题皮肤系统

### 配置文件：[`src/data/themes.json`](src/data/themes.json)

每套主题仅修改颜色与字体，**不改变布局逻辑**：

```jsonc
{
  "themes": [
    {
      "id": "classic",
      "name": "经典商务",
      "colors": {
        "bgPrimary": "#1a1a2e",     // 主背景色
        "bgSecondary": "#16213e",   // 卡片/HUD背景
        "bgTertiary": "#0f3460",    // 装饰元素色
        "cardBack": "#533483",      // 卡牌背面
        "cardBackPattern": "#e94560",// 卡牌背面图案
        "cardFront": "#ffffff",     // 卡牌正面
        "cardBorder": "#333333",    // 卡牌边框
        "textPrimary": "#ffffff",   // 主文字色
        "textSecondary": "#a0a0a0", // 次要文字色
        "accent": "#e94560",        // 强调色
        "accentSecondary": "#ff6b6b",// 次强调色
        "success": "#00d26a",       // 成功色
        "error": "#ff4757",         // 错误色
        "warning": "#ffa502",       // 警告色
        "kfc": "#e4002b",           // KFC 品牌色
        "mcdonalds": "#ffc72c",     // 麦当劳品牌色
        "wallace": "#0066b3",       // 华莱士品牌色
        "pickupCode": "#2ed573",    // 取餐码类型色
        "coupon": "#1e90ff",        // 优惠券类型色
        "combo": "#ff6b81"          // 连击特效色
      },
      "font": {
        "family": "sans-serif",
        "size": { "title": 36, "cardContent": 28, "hud": 18 }
      }
    }
  ]
}
```

### 新增主题步骤
1. 在 `themes.json` 的 `themes` 数组中追加新对象
2. 修改 `colors` 中的 18 个色值 + `font` 配置
3. 重新启动游戏，设置面板中自动出现新选项

---

## 🏗 项目架构

```
src/
├── index.js                    # 入口文件，Phaser 初始化
├── index.html                  # HTML 模板
├── managers/
│   ├── ThemeManager.js         # 主题皮肤管理器
│   ├── LevelManager.js         # 关卡/配对逻辑管理器
│   └── AudioManager.js         # 程序化音效管理器
├── objects/
│   └── Card.js                 # 卡牌组件（翻面/配对动画）
├── scenes/
│   ├── BootScene.js            # 启动场景（资源加载）
│   ├── MenuScene.js            # 主菜单场景（关卡选择）
│   ├── GameScene.js            # 核心游戏场景
│   ├── ResultScene.js          # 结算场景（胜/败）
│   └── SettingsScene.js        # 设置弹窗（主题/音效/存档）
└── data/
    ├── level-schema.json       # JSON Schema 规范
    ├── themes.json             # 主题配置
    └── levels/                 # 3 个示例关卡
```

### 核心数据流

```
LevelManager.buildCardsFromLevel(level)
          ↓
Card[] (32张，已打乱顺序)
          ↓
GameScene._onCardClick() → 选中放入 selectedCards[]
          ↓
selectedCards.length === 2 → _evaluatePair()
          ├── 匹配 → showMatchEffect() → 计算连击/得分
          └── 不匹配 → showErrorEffect() → 扣步数 + 提示
          ↓
_checkGameEnd()
     ├── 全部消除 → ResultScene (win)
     └── 步数耗尽 → ResultScene (lose)
```

---

## 🔧 技术栈

| 类别 | 技术 | 版本 |
|-----|-----|-----|
| 游戏引擎 | Phaser | v3.80+ |
| 打包构建 | Webpack | v5 |
| JS 转换 | Babel | v7 |
| 静态服务 | Nginx | Alpine |
| 容器化 | Docker + docker-compose | v3.8 |
| 编程范式 | 模块化 ES6 Classes | - |
| 资源管理 | Webpack Asset Modules | - |

---

## 🧪 自测清单

```bash
# 构建验证（必须无报错）
npm run build

# 功能验证点：
□ 主菜单 3 个关卡卡片可点击进入
□ 卡牌点击可翻面，翻两张自动判断
□ 8846 与抖音券配对有重点提示（Hard 关）
□ 连击 3 次以上显示连击文字 + 动画加速
□ 配对失败显示订单关联提示
□ 设置面板可切换 3 套主题
□ 设置面板可清除本地存档
□ Docker 构建无错误
□ docker-compose up 后 8080 端口可访问
```

---

## 📄 License

MIT © 2026 前台技能培训系统
