---
title: "布局、提示块与照片墙短代码"
date: 2026-02-20T14:30:00+08:00
categories: ["短代码"]
tags: ["布局", "照片墙", "灯箱"]
description: "集中展示 alertBlockquote、GitHub 提示块、details 折叠面板、tabs 标签页、spoiler 剧透遮罩、grid 网格、链接卡片与 PhotoSwipe 5.x 照片墙。"
---

本文覆盖 `hugo-theme-reimu` 内置的全部排版结构与交互类短代码，便于修改样式后快速回归检查。

## 提示引用块

### 短代码全类型

{{< alertBlockquote type="note" >}}
用于补充背景信息或阅读说明，不会打断正文主线。
{{< /alertBlockquote >}}

{{< alertBlockquote type="tip" >}}
直接复制 `exampleSite/config/_default/` 到站点根目录，只覆写需要调整的配置项即可上线。
{{< /alertBlockquote >}}

{{< alertBlockquote type="important" >}}
多语言站点为各语言配置独立 `contentDir` 并保持文件名一致，顶栏语言切换即可精准定位译文。
{{< /alertBlockquote >}}

{{< alertBlockquote type="warning" >}}
开启 `rss.showFullContent` 时，请确保自定义短代码都提供对应的 `.xml` 模板，避免脚本泄漏到订阅源。
{{< /alertBlockquote >}}

{{< alertBlockquote type="caution" >}}
请勿直接修改主题模块缓存中的文件，定制模板和静态资源应放在站点自身的 `layouts/` 或 `static/` 目录。
{{< /alertBlockquote >}}

### 原生 Markdown 提示块

> [!TIP]
> 主题内置了 blockquote 渲染钩子，直接书写 GitHub 风格的 `> [!NOTE]`、`> [!TIP]`、`> [!WARNING]` 同样生效。

## 折叠面板与剧透遮罩

{{< details summary="点击展开示例站目录结构" >}}
```text
exampleSite/
├── config/_default/
│   ├── hugo.toml
│   ├── markup.toml
│   ├── module.toml
│   └── params.yml
├── content/
│   ├── en/
│   └── zh-cn/
├── data/friends.yml
└── static/images/
```
{{< /details >}}

行内剧透内容默认隐藏，鼠标悬停或点击聚焦后显现：博丽灵梦标志性的法器是 {{< spoiler >}}阴阳玉（Yin-Yang Orb）{{< /spoiler >}}。

## 标签页

{{< tabs 1 center >}}
<!-- tab Hugo Module -->
在 `config/_default/module.toml` 中声明主题模块依赖：

```toml
[[imports]]
path = "github.com/techstay/hugo-theme-reimu"
```
<!-- tab 本地预览 -->
在仓库内直接启动示例站点：

```bash
cd exampleSite
hugo server
```
<!-- tab 构建校验 -->
使用严格警告模式验证生产构建：

```bash
hugo --gc --minify --panicOnWarning
```
{{< /tabs >}}

## 网格布局

{{< grid col="2" >}}
**响应式多列**

传入 `col="2"` 固定列数，或使用 `width="240"` 按容器宽度自适应排列。
<!-- cell -->
**单元格支持完整 Markdown**

每个 `<!-- cell -->` 分隔块内部都能正常渲染加粗、列表、链接和行内代码。
{{< /grid >}}

## 链接卡片

使用 `externalLinkCard` 渲染外部链接卡片：

{{< externalLinkCard title="Hugo 官方文档" link="https://gohugo.io/documentation/" cover="auto" >}}

使用统一入口 `link` 短代码同时演示站内文章与外部链接：

{{< link path="posts/getting-started" cover="/images/gallery-shrine.svg" >}}

{{< link link="https://github.com/techstay/hugo-theme-reimu" title="GitHub: hugo-theme-reimu" cover="auto" >}}

## 照片墙与 PhotoSwipe 灯箱

同一段落中连续书写两张及以上 Markdown 图片（中间不空行）即可自动排版为响应式照片墙；点击照片墙中的任意图片或下方独立插图，即可验证 PhotoSwipe 5.x 灯箱预览与缩放效果：

![绯红晨曦](/images/gallery-dawn.svg)
![暮色神社](/images/gallery-night.svg)
![鸟居徽章](/images/gallery-shrine.svg)

也继续兼容原有的 `gallery` 短代码写法：

{{< gallery >}}
![绯红晨曦（短代码）](/images/gallery-dawn.svg)
![暮色神社（短代码）](/images/gallery-night.svg)
![鸟居徽章（短代码）](/images/gallery-shrine.svg)
{{< /gallery >}}

![独立灯箱测试图](/images/gallery-dawn.svg "独立 SVG 图片用于验证 PhotoSwipe 灯箱")
