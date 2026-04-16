# Sweet Bloom MiniProgram

糖果扫雷微信小程序版。

## 当前状态
- 已从 React + Vite 原型拆出核心玩法逻辑
- 已迁移为原生微信小程序目录结构
- 已支持：难度切换、翻开/标记模式、长按插旗、计时、胜负弹层、本地存档
- 已补充：右上角分享能力、分享到朋友圈入口、震动反馈开关、真实音频播放链路、反馈设置面板
- 已补充：糖果主题视觉文案横幅、资源目录结构、分享图生成占位逻辑

## 目录说明
- `pages/index/` 首页游戏界面
- `utils/board.ts` 棋盘与扫雷规则逻辑
- `utils/storage.ts` 本地存档、计时、奖励计算
- `utils/types.ts` 类型定义
- `utils/assets.ts` 视觉/音效资源路径常量
- `utils/poster.ts` 分享图 SVG 生成逻辑
- `assets/audio/` 音效资源目录
- `assets/images/` 图片资源目录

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
- 放入正式糖果主题素材资源（icon / png / 分享图）替换当前占位方案
- 放入真实 mp3 音效文件，完成播放效果验收
- 补启动图、分享图最终版设计，并在微信开发者工具中联调
- 加入排行榜 / 连胜记录 / 皮肤主题
