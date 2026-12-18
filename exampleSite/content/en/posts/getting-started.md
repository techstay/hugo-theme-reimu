---
title: "Getting Started & Interactive Overview"
date: 2026-03-15T10:00:00+08:00
lastmod: 2026-03-20T12:00:00+08:00
categories: ["Guide"]
tags: ["Reimu", "Hugo", "Interactive"]
description: "Quick tour of hugo-theme-reimu core features: native typewriter subtitle, CSS text-autospace, writing heatmap, tag roulette, and internal post link cards."
---

Welcome to the **hugo-theme-reimu** bilingual showcase. This site exercises the theme's core layouts, modern browser features, and all built-in shortcodes in one place.

## Native Browser Features

- **Zero-dependency typewriter subtitle**: Configured under `languages.<lang>.params.subtitle.typing` in `hugo.toml` and driven by a lightweight native script instead of `typed.js`.
- **Native CSS `text-autospace`**: Mixed CJK and Latin typography gains balanced spacing automatically without JavaScript DOM rewriting—for example: Reimu主题支持Hugo 0.158+原生CSS排版，无需pangu.js介入。
- **Local search & pagination**: Local search builds `algolia.json` per language automatically, and `pagerSize = 2` exercises multi-page pagination across five sample posts.

## Writing Activity Heatmap

The `heatMapCard` shortcode summarizes post dates and word counts across years:

{{< heatMapCard levelStandard="100,300,600" >}}

## Tag Roulette

Click the dice button to spin the `tagRoulette` widget:

{{< tagRoulette tags="Hugo Modules,PhotoSwipe 5,Mermaid 13,KaTeX,View Transitions,Dark Mode" icon="🎲" >}}

## Explore the Rest of the Showcase

Internal navigation cards rendered via `postLinkCard`:

{{< postLinkCard path="posts/layout-and-interactive-shortcodes" cover="auto" >}}

{{< postLinkCard path="posts/media-shortcodes" cover="/images/cover-media.svg" >}}

{{< postLinkCard path="posts/code-mermaid-and-math" cover="/images/gallery-night.svg" >}}

{{< postLinkCard path="posts/archives-and-page-options" cover="/images/gallery-dawn.svg" >}}
