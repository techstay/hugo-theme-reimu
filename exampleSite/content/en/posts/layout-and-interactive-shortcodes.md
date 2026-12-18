---
title: "Layout, Callouts & Gallery Shortcodes"
date: 2026-02-20T14:30:00+08:00
categories: ["Shortcodes"]
tags: ["Layout", "Gallery", "Lightbox"]
description: "Live showcase of alertBlockquote, GitHub alerts, details, tabs, spoiler, grid, externalLinkCard, link, and the PhotoSwipe 5.x gallery."
---

This post verifies every structural and interactive layout shortcode bundled with `hugo-theme-reimu`.

## Alert Blockquotes

### Shortcode Variants

{{< alertBlockquote type="note" >}}
Useful context that highlights key setup notes without interrupting the reading flow.
{{< /alertBlockquote >}}

{{< alertBlockquote type="tip" >}}
Copy `exampleSite/config/_default/` into your site root and override only the keys you need.
{{< /alertBlockquote >}}

{{< alertBlockquote type="important" >}}
Each language uses its own `contentDir` and shares identical file paths so the language dropdown resolves translations directly.
{{< /alertBlockquote >}}

{{< alertBlockquote type="warning" >}}
Enable `rss.showFullContent` only when shortcodes ship matching `.xml` templates to keep feeds free of scripts.
{{< /alertBlockquote >}}

{{< alertBlockquote type="caution" >}}
Avoid editing files inside the theme module cache; place overrides in your site's `layouts/` or `static/` directory.
{{< /alertBlockquote >}}

### Native Markdown Alerts

> [!TIP]
> Standard GitHub-style blockquote alerts (`> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`) are also supported via the built-in blockquote render hook.

## Collapsible Details & Spoiler

{{< details summary="Click to inspect the directory layout" >}}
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

Inline spoiler text stays hidden until hovered or focused: the secret theme mascot is {{< spoiler >}}Hakurei Reimu's Yin-Yang Orb{{< /spoiler >}}.

## Tabs

{{< tabs 1 center >}}
<!-- tab Hugo Module -->
Add the theme as a Hugo Module in `config/_default/module.toml`:

```toml
[[imports]]
path = "github.com/techstay/hugo-theme-reimu"
```
<!-- tab Local Preview -->
Run the example site directly from the repository:

```bash
cd exampleSite
hugo server
```
<!-- tab Build Check -->
Verify zero warnings with production minification:

```bash
hugo --gc --minify --panicOnWarning
```
{{< /tabs >}}

## Grid Layout

{{< grid col="2" >}}
**Responsive Columns**

Use `col="2"` for a fixed column count or `width="240"` for fluid `auto-fit` cards.
<!-- cell -->
**Markdown Inside Cells**

Each `<!-- cell -->` block supports full Markdown formatting, lists, and inline code.
{{< /grid >}}

## Link Cards

External card via `externalLinkCard`:

{{< externalLinkCard title="Hugo Documentation" link="https://gohugo.io/documentation/" cover="auto" >}}

Unified `link` shortcode (internal post + external URL):

{{< link path="posts/getting-started" cover="/images/gallery-shrine.svg" >}}

{{< link link="https://github.com/techstay/hugo-theme-reimu" title="hugo-theme-reimu on GitHub" cover="auto" >}}

## Gallery & PhotoSwipe Lightbox

Write two or more Markdown images consecutively in the same paragraph (without blank lines) to render an automatic responsive photo wall; click any tile or the standalone image underneath to verify the PhotoSwipe 5.x lightbox:

![Reimu Dawn](/images/gallery-dawn.svg)
![Twilight Shrine](/images/gallery-night.svg)
![Shrine Emblem](/images/gallery-shrine.svg)

The legacy `gallery` shortcode remains supported as well:

{{< gallery >}}
![Reimu Dawn (Shortcode)](/images/gallery-dawn.svg)
![Twilight Shrine (Shortcode)](/images/gallery-night.svg)
![Shrine Emblem (Shortcode)](/images/gallery-shrine.svg)
{{< /gallery >}}

![Standalone Lightbox Preview](/images/gallery-dawn.svg "Standalone SVG preview for PhotoSwipe")
