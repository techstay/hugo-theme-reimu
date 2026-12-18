---
title: "快速开始与交互概览"
date: 2026-03-15T10:00:00+08:00
lastmod: 2026-03-20T12:00:00+08:00
categories: ["使用指南"]
tags: ["Reimu", "Hugo", "交互组件"]
description: "快速浏览 hugo-theme-reimu 核心功能：原生副标题打字机、CSS text-autospace 中英文间距、写作热力图、标签轮盘与站内文章卡片。"
---

欢迎来到 **hugo-theme-reimu** 中英双语示例站。本站集中演示主题的核心布局、现代浏览器原生能力以及所有内置短代码。

## 现代浏览器原生能力

- **零依赖副标题打字机**：在 `hugo.toml` 的 `languages.<lang>.params.subtitle.typing` 中按语言配置文案，由轻量原生脚本驱动，已移除 `typed.js`。
- **原生 CSS `text-autospace`**：中英文混排自动留出舒适间距，无需 `pangu.js` 遍历改写 DOM。例如：使用Hugo 0.158+构建Reimu博客时，中文与English和2026数字之间会自动拉开间距。
- **本地搜索与分页**：按语言自动生成 `algolia.json` 搜索索引，同时通过 `pagerSize = 2` 配合 5 篇文章验证多页分页导航。

## 写作热力图

`heatMapCard` 短代码会统计各年份的文章数量与字数分布，支持按年份切换和点击查看详情：

{{< heatMapCard levelStandard="100,300,600" >}}

## 标签轮盘

点击按钮触发 `tagRoulette` 随机抽取动画：

{{< tagRoulette tags="Hugo Modules,PhotoSwipe 5,Mermaid 13,KaTeX,View Transitions,暗黑模式" icon="🎲" >}}

## 继续浏览其他示例

使用 `postLinkCard` 生成的站内文章导航卡片：

{{< postLinkCard path="posts/layout-and-interactive-shortcodes" cover="auto" >}}

{{< postLinkCard path="posts/media-shortcodes" cover="/images/cover-media.svg" >}}

{{< postLinkCard path="posts/code-mermaid-and-math" cover="/images/gallery-night.svg" >}}

{{< postLinkCard path="posts/archives-and-page-options" cover="/images/gallery-dawn.svg" >}}
