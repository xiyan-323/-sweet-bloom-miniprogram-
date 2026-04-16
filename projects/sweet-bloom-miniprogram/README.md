# Sweet Bloom MiniProgram

糖果扫雷微信小程序版。

## 当前状态
- 已从 React + Vite 原型拆出核心玩法逻辑
- 已迁移为原生微信小程序目录结构
- 已支持：难度切换、翻开/标记模式、长按插旗、计时、胜负弹层、本地存档
- 已补充：右上角分享能力、分享到朋友圈入口、震动反馈开关、轻量音效反馈开关

## 目录说明
- `pages/index/` 首页游戏界面
- `utils/board.ts` 棋盘与扫雷规则逻辑
- `utils/storage.ts` 本地存档、计时、奖励计算
- `utils/types.ts` 类型定义

## 使用方式
1. 打开微信开发者工具
2. 导入目录：`projects/sweet-bloom-miniprogram`
3. AppID 可先使用测试号或 `touristappid`
4. 编译后即可体验

## 与原 React 版差异
- React 组件层已改为原生小程序页面
- `window.localStorage` 改为 `wx.getStorageSync / wx.setStorageSync`
- 鼠标右键插旗改为：长按插旗 + 模式切换插旗

## 下一步建议
- 补充正式糖果主题素材资源（icon / png / 分享图）
- 将轻量 toast 音效升级为更正式的音频资源方案
- 加入排行榜 / 连胜记录 / 皮肤主题
