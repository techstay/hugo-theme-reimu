---
title: "About"
comments: false
---

## About Reimu Showcase

This example site doubles as an interactive demo and an automated regression suite for **hugo-theme-reimu**. Every page and shortcode renders offline without requiring third-party API keys or hotlinked external images.

### What Is Covered

- **Bilingual navigation**: English (`/`) and Simplified Chinese (`/zh-cn/`) share identical slugs so the header language switcher jumps cleanly between translations.
- **Zero-config defaults**: Only site-specific overrides live in `config/_default/params.yml`; everything else inherits from the theme.
- **Full shortcode coverage**: Layout blocks, PhotoSwipe 5.x gallery, heatmap, tag roulette, friend links, and all media/game cards.
- **Clean RSS output**: Full-content RSS feeds strip inline `<script>`, `<iframe>`, and stylesheet preload tags automatically.

### Preview Locally

```bash
cd exampleSite
hugo server
```
