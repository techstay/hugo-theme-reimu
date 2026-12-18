---
title: "归档、过时提醒与页级开关"
date: 2024-06-01T08:00:00+08:00
lastmod: 2024-06-01T08:00:00+08:00
categories: ["使用指南"]
tags: ["归档", "配置项"]
comments: false
copyright: false
cover: "rgb(255, 117, 117)"
description: "通过早于一年的发布日期验证文章过时提醒横幅、跨年份归档分组（2024–2026）、多页分页以及单篇文章级 front matter 开关。"
---

这篇文章刻意设定发布日期为 **2024-06-01**，用于验证 `hugo-theme-reimu` 的时间相关特性与单页覆盖开关。

## 自动过时提醒横幅

示例站在 `params.yml` 中开启了 `outdate.enable: true` 且 `daysAgo: 180`。由于本文最后更新时间超过 180 天，正文顶部会自动渲染当前语言对应的过时提醒提示块。

单篇文章也可以通过 front matter 强制开启或关闭该横幅：

```yaml
outdated: true   # 立即在构建期渲染过时提醒
outdated: false  # 即使超过 daysAgo 也不显示提醒
```

## 跨年份归档与多页分页

- 五篇示例文章横跨 **2024**、**2025**、**2026** 三个年份，可直观检查 `/zh-cn/archives/` 的年份分组与 `heatMapCard` 年份切换。
- 示例站设置 `pagerSize = 2`，每门语言下的 5 篇文章自动拆分为 3 页（`/zh-cn/`、`/zh-cn/page/2/`、`/zh-cn/page/3/`），覆盖首页分页导航。

## 页级 Front Matter 开关

本文同时设置了三项单页覆写参数：

- `comments: false` — 即使站点全局启用了评论系统，本页也不渲染评论区与评论计数。
- `copyright: false` — 即使全局开启 `article_copyright.enable: true`，本页也隐藏文末版权卡片。
- `cover: "rgb(255, 117, 117)"` — 文章页头图使用纯色背景，首页列表卡片自动回退默认封面图。
