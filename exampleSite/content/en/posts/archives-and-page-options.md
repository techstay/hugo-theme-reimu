---
title: "Archives, Outdate Notice & Page-Level Switches"
date: 2024-06-01T08:00:00+08:00
lastmod: 2024-06-01T08:00:00+08:00
categories: ["Guide"]
tags: ["Archives", "Configuration"]
comments: false
copyright: false
cover: "rgb(255, 117, 117)"
description: "Older dated post verifying the automatic outdate warning banner, multi-year archive grouping (2024-2026), pagination, and per-page front matter switches."
---

This post is intentionally dated **2024-06-01** so it tests several time- and page-level features in `hugo-theme-reimu`.

## Automatic Outdate Banner

Because `params.yml` enables `outdate` with `daysAgo: 180` and this post's `lastmod` is more than 180 days old, the theme automatically displays a localized warning banner at the top of the article body.

You can also force or suppress the notice per post with front matter:

```yaml
outdated: true   # Force server-rendered warning immediately
outdated: false  # Suppress even when older than daysAgo
```

## Multi-Year Archives & Pagination

- Having posts dated in **2024**, **2025**, and **2026** verifies multi-year grouping on `/archives/` and year switching inside `heatMapCard`.
- With `pagerSize = 2` and 5 posts per language, the home page renders 3 paginated pages (`/`, `/page/2/`, `/page/3/`).

## Per-Page Front Matter Switches

This article sets three page-level overrides in front matter:

- `comments: false` — hides comment blocks and comment counters even when a comment provider is enabled globally.
- `copyright: false` — suppresses the article copyright card even though `article_copyright.enable: true` globally.
- `cover: "rgb(255, 117, 117)"` — uses a CSS color backdrop for the header banner while falling back gracefully on home cards.
