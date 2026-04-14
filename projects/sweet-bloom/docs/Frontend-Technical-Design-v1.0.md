# Sweet Bloom 前端详细技术设计文档

- 文档版本：V1.0
- 项目名称：Sweet Bloom
- 文档类型：前端技术设计文档
- 撰写日期：2026-04-08
- 适用阶段：MVP 研发启动前

---

# 1. 文档目标

本文档用于定义 Sweet Bloom 的前端实现方案，确保产品、设计、前端、测试对于以下内容达成一致：

- 页面结构
- 前端模块拆分
- 游戏逻辑层设计
- 状态管理方式
- 组件职责边界
- 动效触发策略
- 本地数据存储方案
- MVP 版本开发顺序

文档目标是让研发可直接依据本文档开始项目搭建与功能开发。

---

# 2. 技术目标

前端方案需要满足以下要求：

1. 严格还原经典排雷逻辑
2. UI 表现与逻辑引擎解耦
3. 具备较好的可维护性与可扩展性
4. 支持桌面端与移动端交互差异
5. 大棋盘下保持渲染与交互流畅
6. 便于后续接入主题皮肤、每日挑战、成绩系统等功能

---

# 3. 技术栈建议

## 3.1 MVP 推荐方案

推荐技术栈：
- React
- TypeScript
- Vite
- SCSS / CSS Modules
- Framer Motion
- Zustand

说明：
- React：组件化开发效率高，适合棋盘 UI 拆分
- TypeScript：保证游戏状态和逻辑类型清晰
- Vite：启动快、配置轻，适合原型与正式项目并行
- Framer Motion：适合处理轻量高级动效
- Zustand：足够轻，适合中小体量状态管理

---

## 3.2 可替代方案

若团队已有统一技术方案，也可替换为：
- Vue 3 + TypeScript + Pinia
- Flutter（如目标优先为移动端 App）

但从 Web 原型与快速落地角度，优先推荐 React。

---

# 4. 前端总体架构

建议采用分层架构：

1. **Game Engine 层**
   - 纯逻辑层
   - 负责棋盘生成、开格、标记、胜负判断

2. **Store 层**
   - 管理运行时状态
   - 串联引擎输出与 UI 渲染

3. **UI 组件层**
   - 页面和通用组件
   - 基于状态做展示

4. **动画表现层**
   - 根据状态变化触发动效
   - 不直接参与规则判断

5. **持久化层**
   - 本地存储成绩、偏好、最近对局

---

# 5. 项目目录结构建议

```txt
src/
  app/
    App.tsx
    router.tsx
  pages/
    HomePage/
    DifficultyPage/
    GamePage/
    SettingsPage/
  components/
    TopBar/
    StatusCapsules/
    Board/
    Cell/
    BottomControls/
    ResultModal/
    ThemePreview/
  game/
    engine/
      createBoard.ts
      placeMines.ts
      calculateAdjacents.ts
      openCell.ts
      toggleFlag.ts
      chordOpen.ts
      floodFill.ts
      checkWin.ts
      revealAllMines.ts
      types.ts
      utils.ts
    config/
      difficulty.ts
      theme.ts
  store/
    gameStore.ts
    settingsStore.ts
    recordStore.ts
  hooks/
    useGameTimer.ts
    useLongPress.ts
    useBoardScale.ts
  utils/
    storage.ts
    format.ts
    device.ts
  styles/
    tokens.scss
    global.scss
```

---

# 6. 页面设计与职责

## 6.1 HomePage

职责：
- 展示品牌主视觉
- 进入开始游戏流程
- 展示继续上局入口
- 进入设置页

核心状态依赖：
- 最近对局是否存在
- 当前主题
- 最佳成绩摘要

---

## 6.2 DifficultyPage

职责：
- 展示四档难度卡片
- 根据用户选择初始化对应局面
- 跳转至 GamePage

核心状态依赖：
- 难度配置表

---

## 6.3 GamePage

职责：
- 承载完整对局体验
- 渲染棋盘、状态栏、底部操作
- 管理游戏内交互事件
- 监听胜负状态并展示结果弹窗

核心状态依赖：
- 当前 GameState
- 当前 UIState
- 当前主题配置

---

## 6.4 SettingsPage

职责：
- 调整音效、震动、操作模式等设置
- 保存本地偏好

---

# 7. 核心数据模型

## 7.1 Cell 数据结构

```ts
export type Cell = {
  row: number
  col: number
  isMine: boolean
  isOpen: boolean
  isFlagged: boolean
  adjacent: number
}
```

字段说明：
- row / col：坐标
- isMine：是否为坏糖
- isOpen：是否已翻开
- isFlagged：是否被标记
- adjacent：周边坏糖数量

---

## 7.2 GameStatus

```ts
export type GameStatus = 'ready' | 'playing' | 'win' | 'lose'
```

说明：
- ready：棋盘已创建但尚未首击
- playing：游戏进行中
- win：胜利
- lose：失败

---

## 7.3 Difficulty 类型

```ts
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'
```

---

## 7.4 GameState

```ts
export type GameState = {
  rows: number
  cols: number
  mineCount: number
  board: Cell[][]
  status: GameStatus
  difficulty: Difficulty
  firstClick: boolean
  openedCount: number
  flaggedCount: number
  timer: number
  explodedCell?: { row: number; col: number }
}
```

---

## 7.5 UIState

```ts
export type InputMode = 'open' | 'flag'

export type UIState = {
  inputMode: InputMode
  showWinModal: boolean
  showLoseModal: boolean
  isPaused: boolean
  boardScale: number
  boardOffsetX: number
  boardOffsetY: number
}
```

---

## 7.6 SettingsState

```ts
export type ThemeName = 'strawberry' | 'mint' | 'vanilla' | 'grape'

export type SettingsState = {
  soundEnabled: boolean
  musicEnabled: boolean
  vibrationEnabled: boolean
  longPressToFlag: boolean
  inputModeVisible: boolean
  theme: ThemeName
}
```

---

# 8. 难度配置设计

建议使用独立配置文件：

```ts
export const difficultyMap = {
  easy: { rows: 8, cols: 8, mineCount: 10, label: '甜心入门' },
  medium: { rows: 12, cols: 12, mineCount: 20, label: '果冻试炼' },
  hard: { rows: 16, cols: 16, mineCount: 40, label: '焦糖专家' },
  expert: { rows: 20, cols: 20, mineCount: 72, label: '糖霜大师' },
}
```

作用：
- 页面和引擎统一读取配置
- 后续支持扩展自定义模式

---

# 9. 游戏引擎设计

## 9.1 设计原则

游戏引擎应满足：
- 纯函数优先
- 尽量不依赖 UI 层
- 输入输出清晰可测试
- 每个动作单独拆分

---

## 9.2 核心模块

### 9.2.1 createBoard
职责：
- 创建空棋盘
- 初始化所有 Cell

输入：
- rows
- cols

输出：
- board: Cell[][]

---

### 9.2.2 placeMines
职责：
- 在首击后生成坏糖位置
- 排除首击格及必要保护范围

输入：
- board
- mineCount
- excludeRow
- excludeCol

输出：
- 更新后的 board

---

### 9.2.3 calculateAdjacents
职责：
- 计算所有安全格的周边坏糖数量

---

### 9.2.4 openCell
职责：
- 执行单格翻开逻辑
- 判断是否踩雷
- 判断是否需要扩展
- 判断是否胜利

---

### 9.2.5 floodFill
职责：
- 基于 BFS 展开空白区域
- 返回本次被打开的格子集合

---

### 9.2.6 toggleFlag
职责：
- 切换格子标记状态
- 更新 flaggedCount

---

### 9.2.7 chordOpen
职责：
- 对已开的数字格执行快捷展开

---

### 9.2.8 checkWin
职责：
- 判断所有安全格是否已翻开

---

### 9.2.9 revealAllMines
职责：
- 游戏失败时显示所有坏糖

---

# 10. 核心逻辑流程

## 10.1 初始化流程

1. 用户选择难度
2. 根据 difficultyMap 创建空棋盘
3. GameState 置为 ready
4. firstClick = true
5. 跳转至 GamePage

---

## 10.2 首击流程

1. 用户点击某个格子
2. 若 firstClick = true：
   - 调用 placeMines
   - 调用 calculateAdjacents
   - firstClick = false
   - status = playing
3. 继续执行 openCell 正常逻辑

---

## 10.3 正常开格流程

1. 判断游戏状态是否允许操作
2. 判断格子是否已开/已标记
3. 若是坏糖 → 失败
4. 若是安全格 → 打开
5. 若 adjacent = 0 → floodFill
6. 若满足胜利条件 → 胜利

---

## 10.4 标记流程

1. 用户右键或长按
2. 判断格子是否已开
3. 切换 isFlagged
4. 更新 flaggedCount

---

## 10.5 快捷展开流程

1. 用户点击已开的数字格
2. 统计周围标记数
3. 若标记数 === adjacent：
   - 打开周边未标记未翻开的格
4. 若其中包含坏糖 → 失败

---

# 11. floodFill 设计细节

## 11.1 采用 BFS 的原因

不建议递归 DFS，原因：
- 极端情况下递归层数过深
- 不利于后续控制展开顺序
- 不利于和动画系统结合

推荐使用 BFS 队列实现。

---

## 11.2 输出结构建议

floodFill 除了更新 board，还建议返回：

```ts
{
  opened: Array<{ row: number; col: number; wave: number }>
}
```

作用：
- 为 UI 层提供波纹展开顺序
- wave 可作为延迟动画依据

---

# 12. 状态管理方案

## 12.1 gameStore 职责

负责维护：
- 当前游戏主状态
- 初始化局面
- 对外暴露交互方法
- 协调引擎与页面

建议方法：

```ts
startGame(difficulty)
openAt(row, col)
flagAt(row, col)
chordAt(row, col)
restartGame()
quitGame()
updateTimer()
```

---

## 12.2 settingsStore 职责

负责维护：
- 音效偏好
- 震动偏好
- 主题偏好
- 输入模式偏好

并自动持久化到 localStorage。

---

## 12.3 recordStore 职责

负责维护：
- 各难度最佳时间
- 最近一局快照
- 胜负统计

---

# 13. 组件设计

## 13.1 Board 组件

职责：
- 接收 board 数据
- 按二维结构渲染 Cell
- 处理整体缩放与拖拽

输入：
- board
- onCellClick
- onCellLongPress
- onCellChord
- theme

---

## 13.2 Cell 组件

职责：
- 渲染单个格子的全部状态
- 根据 Cell 数据决定视觉样式
- 输出点击、长按等事件

建议状态枚举：
- closed
- pressed
- flagged
- open-empty
- open-number
- mine
- exploded
- wrong-flag

---

## 13.3 StatusCapsules 组件

职责：
- 显示剩余坏糖数
- 显示时间
- 显示进度

---

## 13.4 BottomControls 组件

职责：
- 显示翻开模式 / 标记模式切换
- 提供重开入口
- 为移动端提供清晰操作模式反馈

---

## 13.5 ResultModal 组件

职责：
- 统一承载胜利/失败弹窗
- 根据状态切换文案、按钮、动效

---

# 14. 交互适配方案

## 14.1 桌面端

- 左键：openAt
- 右键：flagAt
- 点击数字格：chordAt
- 阻止默认右键菜单

---

## 14.2 移动端

- 单击：openAt
- 长按：flagAt
- 已打开数字格再次点击：chordAt
- 双指缩放棋盘
- 单指拖动大棋盘

---

## 14.3 长按处理

建议单独封装 `useLongPress` Hook：
- 可配置触发阈值（如 280ms~350ms）
- 可区分点击和长按
- 可在移动端避免误触

---

# 15. 动画设计接入

## 15.1 动画原则

- 动画不嵌入引擎逻辑
- 通过状态变化触发动画
- 动画可关闭或降级

---

## 15.2 建议动画映射

| 事件 | 动画 |
|---|---|
| 点击未开格 | scale down + bounce |
| 打开数字格 | opacity + surface flatten |
| 空白扩展 | wave reveal |
| 标记 | drop-in |
| 失败 | crack + shake + reveal |
| 胜利 | glow + confetti |

---

## 15.3 实现方式建议

- 单格微动效：CSS transition + Motion
- 批量展开：根据 floodFill 返回的 wave 顺序添加 delay
- 胜利/失败特效：页面级动画层处理

---

# 16. 计时器设计

## 16.1 规则

- 首击前不计时
- 首击后开始计时
- 胜利或失败时停止
- 暂停时停止

---

## 16.2 实现建议

封装 `useGameTimer`：
- 根据 game status 启停
- 每秒更新 store.timer
- 卸载时清理 interval

---

# 17. 本地持久化设计

## 17.1 localStorage 数据项建议

- `sweetBloom.settings`
- `sweetBloom.records`
- `sweetBloom.lastGame`

---

## 17.2 Settings 存储内容

- 音效开关
- 震动开关
- 操作偏好
- 当前主题

---

## 17.3 Records 存储内容

- 各难度最佳时间
- 胜利次数
- 失败次数
- 最近一次通关时间

---

## 17.4 最近对局快照

快照内容建议包含：
- 难度
- 棋盘数据
- 当前时间
- 当前状态
- 当前设置模式

说明：
MVP 阶段可选实现，优先级低于核心玩法。

---

# 18. 异常与边界情况处理

## 18.1 首击保护范围不足

若棋盘过小导致无法完全排除首击周边区域，应至少保证：
- 首击格不为坏糖

---

## 18.2 标记数超过坏糖数

允许发生，不做强限制。
这是经典排雷中的正常行为。

---

## 18.3 失败后继续操作

失败后棋盘进入只读状态，不再响应交互。

---

## 18.4 胜利后自动补旗

MVP 可选：
- 胜利后自动展示剩余坏糖位置
- 也可不补旗，仅展示结果

建议首版不做强制自动补旗，以保持状态简洁。

---

# 19. 测试建议

## 19.1 单元测试重点

优先覆盖：
- placeMines
- calculateAdjacents
- openCell
- floodFill
- chordOpen
- checkWin

---

## 19.2 测试用例示例

- 首击不会触发失败
- 角落数字计算正确
- 中间数字计算正确
- 空白区域展开完整
- 错误标记下快捷展开会失败
- 所有安全格打开后准确胜利

---

## 19.3 UI 测试重点

- Cell 不同状态渲染正确
- 长按与点击区分正确
- 右键菜单被正确屏蔽
- 大棋盘缩放拖拽正常
- 失败/胜利弹窗展示正常

---

# 20. 开发阶段建议

## 20.1 第一阶段：搭架子

- 初始化项目
- 建立路由与页面骨架
- 建立 difficulty 配置
- 建立基础 store

---

## 20.2 第二阶段：做游戏引擎

- createBoard
- placeMines
- calculateAdjacents
- openCell
- floodFill
- toggleFlag
- checkWin

---

## 20.3 第三阶段：接 UI

- Board
- Cell
- 顶部状态栏
- 底部操作栏
- 结果弹窗

---

## 20.4 第四阶段：动效与体验优化

- 空白扩散波纹
- 标记动效
- 失败/胜利效果
- 大棋盘拖拽缩放

---

## 20.5 第五阶段：本地记录与设置

- 设置持久化
- 最佳成绩记录
- 最近一局恢复（可选）

---

# 21. MVP 交付物定义

MVP 前端交付应至少包含：

1. 可从首页进入游戏
2. 可选择 4 档难度
3. 完整可玩的一局排雷
4. 首击保护生效
5. 支持标记与快捷展开
6. 显示胜利与失败状态
7. 基础糖果风 UI 生效
8. 基础动效生效
9. 设置项可本地保存

---

# 22. 结论

Sweet Bloom 的前端实现应坚持一个原则：
**逻辑像经典排雷一样可靠，界面像现代精品游戏一样精致。**

因此架构上必须做到：
- 逻辑层独立
- UI 层可塑
- 动画层解耦
- 状态层清晰

这样既能快速完成 MVP，也能为后续的主题扩展、排行榜、每日挑战和视觉升级留下足够空间。
