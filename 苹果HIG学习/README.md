# 苹果 HIG 学习 — 实物演示

Apple 人机交互指南（Human Interface Guidelines）学习过程中搭建的可交互 HTML 原型。每个文件对应一个或一组概念，双击即可在浏览器中查看。

## 📖 学习主页面

| 文件 | 说明 |
|---|---|
| **`layout-reference.html`** | 布局+菜单章节总览 — 左侧 Outline View 导航，右侧完整详解 |
| **`menu-playground.html`** | 菜单与操作交互 Playground — 点击/右键/选中文字，五个菜单类型实物演示 |

## 布局章节 — 概念演示

| 文件 | 对应 HIG 概念 | 讲什么 |
|---|---|---|
| `hig-box-vs-card.html` | Box / Card / List Section | 三栏对比：控件的围栏 vs 内容的卡片 vs 设置列表的分组 |
| `list-styles-showcase.html` | List 六种样式 | 同一组数据（WiFi/蓝牙/蜂窝）在 `.plain` `.grouped` `.insetGrouped` `.inset` `.sidebar` `.automatic` 下的视觉差异 |
| `hig-label-showcase.html` | Label | 纯文字 / 图标+文字 / 四级标签颜色 / 彩色胶囊(Tag) / 可编辑(TextField) — 五种形态的实物对比 |

## 学习笔记

完整笔记在 `.claude-memory/apple-hig-learning-notes.md`，包括：
- Box → Collection → Column View → Disclosure Control → Label → List & Table → Lockup 七节
- Clover220 自己的命名体系（Text / Tag / IconLabel）
- 和 AI 沟通时的标准描述方式

## 动效库原型

位于 `/Users/Admin/Desktop/Clover220 的 动效库/`：
- `card-staggered-transition.html` — 卡片交错出入动画
- `tab-capsule.html` — Tab 胶囊切换器
- `holographic-card.html` — 虹彩全息卡片着色器
