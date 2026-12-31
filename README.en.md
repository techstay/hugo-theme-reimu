
<div align = center>
  <img src="https://fastly.jsdelivr.net/gh/D-Sketon/blog-img/icon.png"/>
  <h1>hugo-theme-reimu</h1>
  <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fhugo-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version">
  <img alt="GitHub License" src="https://img.shields.io/github/license/D-Sketon/hugo-theme-reimu">
  <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/hugo-theme-reimu">
  <p align="center">
  💘 Hakurei Reimu 💘
  </p>

[Demo](https://d-sketon.github.io/hugo-theme-reimu) | [Change Log](https://github.com/D-Sketon/hugo-theme-reimu/blob/main/CHANGELOG.md)

[简体中文](https://github.com/D-Sketon/hugo-theme-reimu/blob/main/README.md) | English

<img src="https://cdn.jsdelivr.net/gh/D-Sketon/hugo-theme-reimu/images/screenshot.png"/>
</div>

A Hakurei Reimu style Hugo theme. Migrated from [hexo-theme-reimu](https://github.com/D-Sketon/hexo-theme-reimu).

> [!WARNING]
> **Personal Fork Notice**: This repository ([techstay/hugo-theme-reimu](https://github.com/techstay/hugo-theme-reimu)) is a heavily customized personal fork of the upstream theme, and its commit history may be rewritten and force-pushed (`git push --force`) at any time. If you use this fork, **do not run `git pull` directly** when updating to avoid merge conflicts; instead, remove the local copy and re-clone, or run `git fetch --all && git reset --hard origin/main` to sync cleanly.

---

| framework                    | repository                                                         | version                                                                                                                                                                                     | stars                                                                                              |
| ---------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [Hexo](https://hexo.io/)     | [hexo-theme-reimu](https://github.com/D-Sketon/hexo-theme-reimu)   | <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fhexo-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version">  | <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/hexo-theme-reimu">  |
| [Hugo](https://gohugo.io)    | [hugo-theme-reimu](https://github.com/D-Sketon/hugo-theme-reimu)   | <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fhugo-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version">  | <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/hugo-theme-reimu">  |
| [Astro](https://astro.build) | [astro-theme-reimu](https://github.com/D-Sketon/astro-theme-reimu) | <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fastro-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version"> | <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/astro-theme-reimu"> |

**Issues and PRs Welcome!**

## Features

### Basic Functions

- ✨ Full blog functionality
- 🔄 Compatible with Hugo 0.158.0+
- 📱 Responsive layout
- 🌙 Dark mode support
- 🅰️ i18n support

### Code & Math

- 🖥️ Syntax highlighting and native Clipboard copy (built-in `render-codeblock` hook works out of the box)
- ➗ KaTeX / MathJax 4 math formula support
- 📊 Mermaid 13 diagram support (native zoom & pan)

### Search & Comments

- 🔍 Algolia search integration
- 💬 Multiple comment systems support:
  - Waline
  - Twikoo
  - Giscus
  - Disqus
  - Utterances
  - Beaudar

### Statistics & Analytics

- 📊 Article reading statistics (Waline)
- 👥 Visitor statistics (Vercount)
- 📈 Analytics (Google Analytics / Clarity / Umami / Cloudflare Web Analytics / Baidu)

### Media & Interactive Features

- 🖼️ Lazy loading for images
- ⚡ Loading animations
- 🖱️ Mouse effects:
  - Animation effects
  - Reimu cursor style
- 👾 Live2D / Live2D-widgets integration

### Navigation & Structure

- 📑 Table of Contents
- 🔧 Service Worker implementation
- 📰 RSS feed

### Design & Customization

- 🎨 Icon support:
  - Iconfont
  - Font Awesome
- 🔗 Built-in shortcodes:
  - Internal links
  - External links
  - Friend links
  - Heatmap
  - Tag Roulette
  - Alert Blockquote
  - Tabs
  - Gallery
  - Grid Layout
  - Foldable Panel
  - Spoiler
  - Media cards & players: Douban (`douban`), Bangumi (`bgm`), Steam (`steam`), TMDB (`tmdb`), Game Score (`gamescore`), Bilibili (`bilibili`), NetEase Cloud Music (`netease`), Apple Music / Audio (`music`)
- 🎨 Dynamic theme color adaptation
- ©️ Article copyright declaration
- 🌐 Custom CDN source / local source configuration
- 📜 Custom Font Family
- 🎨 Share card functionality

## Installation

> Out-of-the-box setup: copy [`exampleSite/config/_default/`](./exampleSite/config/_default/) into your Hugo site root, customize `params.yml`, and start writing! Preview locally with `cd exampleSite && hugo server`.

### Method 1: Hugo Module (Recommended)

Suitable for users familiar with the Go ecosystem, supports version management and explicit updates.

```bash
hugo new site quickstart
cd quickstart
hugo mod init github.com/<your-github-username>/quickstart  # Replace <your-github-username> with your actual GitHub username
# Copy exampleSite/config/_default/ to your site root, then run:
hugo server
```

### Method 2: Git Submodule

Suitable for users who prefer manual management of theme versions.

```bash
hugo new site quickstart
cd quickstart
git init
git submodule add https://github.com/D-Sketon/hugo-theme-reimu.git themes/reimu
echo 'theme = "reimu"' >> hugo.toml
hugo server
```

Choose the installation method that suits you best, and you can start using **Hugo Theme Reimu** right away!

## Usage

<details>
<summary>Create Configuration</summary>

### Creating Configuration

Copy `exampleSite/config/_default/` from this repository into your site root and customize `params.yml` as needed. You can preview the starter locally with `cd exampleSite && hugo server`.

#### Theme Configuration

The theme ships complete defaults in `config/_default/params.yml`. Your site's `config/_default/params.yml` only needs to override your own settings.

#### Data Configuration

To customize random covers, friend links, or CDN vendors, create a `data/` directory in your site root (all optional; theme defaults apply automatically):

- `data/covers.yml`: random post covers (see `data/reimu_covers.yml`)
- `data/friends.yml`: friend links (see `data/reimu_friends.yml`)
- `data/vendor.yml`: custom CDN vendor overrides (see `data/vendor.yml`)

#### Static Resource Configuration

The theme's static resources (Favicon, header images, etc.) are located in the `static` folder. You can create corresponding folders in the outer `static` folder and copy the files from inside the theme to the outer folders to override the theme's default files.

> In summary, it's not recommended to modify files directly inside the theme. Instead, create corresponding folders in the outer directory and copy the theme's files there to override the default files. This approach makes theme upgrades easier.

</details>
<details>

<summary>Basic Structure</summary>

### Basic Structure

To ensure proper display, please create `archives` and `post` folders in `content` by referring to `_example` (the `_index.md` inside cannot be omitted, and note that `post`'s `draft` should be set to `true`)

#### archives

- `_index.md` is used to display the archive page, cannot be omitted

#### post

Create articles in this directory, note that articles with `draft` set to `true` will not be displayed on the homepage

- `_index.md` is used to prevent the generation of `post/index.html`, cannot be omitted

#### about\.md

About page

#### friend\.md

Friend link page

</details>

<details>
<summary>Avatar, Cover, Banner, and Favicon</summary>

### Avatar, Cover, Banner, and Favicon

#### Avatar

The avatar should be saved at `static/avatar/avatar.webp`. You can modify the filename in `params.yml`

```yaml
avatar: "avatar.webp"
```

#### Cover

For random cover images, refer to the file structure in the theme's `data/reimu_covers.yml`. Create a `covers.yml` file in the outer `data` folder with the following format:

```yaml
- https://example.com/1.jpg
- https://example.com/2.jpg
```

`banner` and `cover` behave as follows:

- Article header image prefers front matter `banner`; if `banner` is not set, it falls back to `cover` for backward compatibility
- List card cover prefers front matter `cover` (URL only); when `cover` is unset, `false`, or `rgb(...)`, it falls back to random images from `data/covers.yml`
- If random covers are unavailable, it falls back to the global `banner`

Recommended (separate header and card images):

```yaml
---
title: Hello World
banner: https://example.com/post-header.webp
cover: https://example.com/post-card.webp
---
```

Legacy-compatible (cover only):

```yaml
---
title: Hello World
cover: https://example.com/cover.webp
---
```

#### Banner

The banner is saved at `themes/hugo-theme-reimu/static/images/banner.webp`. You can modify the path and name in `params.yml`

```yaml
banner: "images/banner.webp"
```

#### Favicon

The Favicon is saved at `themes/hugo-theme-reimu/static/favicon.ico`. You can replace it with your own file. Updates may be affected by Hugo and browser caching. Clear Hugo cache (`hugo --cleanDestinationDir`) and browser cache, then hard refresh to confirm changes.

#### Article Summary

Disabled by default. You can choose to display the article summary in the subtitle or at the beginning of the article.

```yaml
summary:
  enable: false
  style: 'subtitle' # 'subtitle' or 'blockquote'
```

</details>

<details>

<summary>Sidebar</summary>

### Sidebar

#### Sidebar Position

Default on the right. You can modify it in `params.yml`.

```yaml
sidebar:
  position: right # left | right | false
  menu: true # whether to show the sidebar menu button, ignored on mobile devices
  article:
    show_common: true # whether to show common sidebar on article pages, ignored on mobile devices
```

Additionally, you can control it through the article's front matter, which takes precedence over the global configuration.

```yaml
---
sidebar: left # left | right | false
---
```

> When sidebar is set to false, the sidebar will be hidden, and widgets will not be displayed at the same time.

#### TOC

Enabled by default, with automatic hiding for short posts based on word count. You can modify it in `params.yml` (legacy boolean format `toc: true | false` is also supported):

```yaml
toc:
  enable: true
  min_word_count: 400 # Hide TOC when post WordCount is below this threshold (0 disables threshold)
```

Additionally, you can control it through the article's front matter, which takes precedence over the global configuration and word-count threshold.

```yaml
---
toc: true # true | false
---
```

#### Social Links

You can configure sidebar social links in `params.yml`, supporting both map and array formats (choose one).

Style 1: map (legacy-compatible)

```yaml
social:
  github: https://github.com/yourname
  bilibili: https://space.bilibili.com/yourname
  # weixin: https://example.com/your-weixin-link
  # qq: https://example.com/your-qq-link
  tiktok: https://www.tiktok.com/@yourname
```

Style 2: array (newly supported)

```yaml
social:
  - name: github
    url: https://github.com/yourname
  - name: tiktok
    url: https://www.tiktok.com/@yourname
```

#### Widgets

You can configure the widgets in the sidebar in `params.yml`.

```yaml
widgets:
  - category
  - tag
  - tagcloud
  - recent_posts
```

You can also configure the behavior of the widgets through the following configuration:

```yaml
category_limits: 10
tag_limits: 10
recent_posts_limits: 5
tagcloud_limits: 20
```

</details>
<details>
<summary>Footer</summary>

### Footer

#### Basic Information

The footer section allows you to configure basic display information and statistics.

```yaml
footer:
  since: 2020 # The starting year displayed in the copyright information (e.g., 2020-current year)
  powered: true # Whether to display copyright information
  count: true # Whether to display word count and reading time statistics
  vercount: true # Whether to enable Vercount visitor counting statistics (production only)
```

#### ICP Filing

For websites hosted in mainland China, you can display ICP filing information as required by regulations.

```yaml
icp:
  icpnumber: # ICP filing number
  beian: # Public Security Bureau filing number
  recordcode: # Record code parameter from the Public Security Bureau filing link
```

#### Moe ICP Filing (v0.12.1+)

[Moe ICP Filing](https://icp.gov.moe/)

```yaml
moe_icp:
  icpnumber: # Moe ICP filing number
```

</details>
<details>
<summary>Code Blocks</summary>

### Code Blocks

To ensure proper display of code blocks, make sure you have the following configuration in `hugo.toml`

```toml
[markup.highlight]
guessSyntax = true
noClasses = false
```

Code blocks also provide code copying functionality. Click the copy button in the top right corner of the code block to copy the code. You can configure the copy functionality in `params.yml`.  
`success` is the prompt shown when copying is successful, `fail` is the prompt shown when copying fails. Additionally, you can configure copyright notices - when the copied text exceeds `count` characters, the copyright notice will be added after the copied content.

```yaml
clipboard:
  success:
    en: Copy successfully (*^▽^*)
    zh-CN: 复制成功 (*^▽^*)
    zh-TW: 複製成功 (*^▽^*)
    ja: コピー成功 (*^▽^*)
  fail:
    en: Copy failed (ﾟ⊿ﾟ)ﾂ
    zh-CN: 复制失败 (ﾟ⊿ﾟ)ﾂ
    zh-TW: 複製失敗 (ﾟ⊿ﾟ)ﾂ
    ja: コピー失敗 (ﾟ⊿ﾟ)ﾂ
  copyright:
    enable: false
    count: 50 # The number of characters when the copyright is displayed
    license_type: by-nc-sa # https://creativecommons.org/licenses
```

v0.2.0 added configuration to control the default expansion state of code blocks. `expand` can be set to `true`, `false`, or a number - the number indicates that code blocks will be collapsed by default when the number of lines exceeds this value.

```yaml
code_block:
  expand: true # true | false | number
```

</details>
<details>
<summary>Site comments</summary>

### Site comments

> Site comments can be individually controlled for each article using `comments` in the front matter.  
> When `comments` is `false`, comments won't be displayed. When it's `true` or not specified, the display will be determined by the `params.yml` configuration.

> Support for multiple comment systems simultaneously after version 0.8.0+

Global comment system configuration:

```yaml
comment:
  title: # Title of the comment box
    en: Leave a comment
    zh-CN: 说些什么吧！
    zh-TW: 說些什麼吧！
    ja: コメントを残す
  default: waline # Default comment system used when multiple are enabled
```

If using [Waline](https://waline.js.org/)  
Please refer to their [official documentation](https://waline.js.org/guide/get-started/) to complete the `LeanCloud` configuration, then set `waline.enable` to `true` in `params.yml` and fill in your `serverURL`

```yaml
waline:
  enable: true
  serverURL: "your server url"
  locale: {} # https://waline.js.org/guide/features/i18n.html#%E8%87%AA%E5%AE%9A%E4%B9%89%E8%AF%AD%E8%A8%80
  emoji: [weibo, alus, bilibili, qq, tieba, tw-emoji]
  meta:
    - nick
    - mail
    - link
  requiredMeta:
    - nick
    - mail
  wordLimit: 0
  pageSize: 10
  pageview: true
```

If using [twikoo](https://twikoo.js.org)  
Please refer to their [official documentation](https://twikoo.js.org/quick-start.html) to complete Tencent Cloud or Vercel deployment, then set `twikoo.enable` to `true` in `params.yml` and fill in your `envId`

```yml
twikoo:
  enable: true
  envId: # Tencent cloud environment fill envId; Vercel environment fill address (https://xxx.vercel.app)
  region:
```

If using [giscus](https://giscus.app/)  
Please refer to the documentation to complete repository configuration, then set `giscus.enable` to `true` in `params.yml` and fill in the corresponding data

```yml
giscus:
  enable: true
  repo: "your repo"
  repoId: "your repoId"
  category: "your category"
  categoryId: "your categoryId"
  mapping: pathname
  strict: 0
  reactionsEnabled: 1
  emitMetadata: 0
  inputPosition: bottom
  theme:
    light: # optional, supports built-in giscus theme names or custom CSS URL
    dark: # optional, supports built-in giscus theme names or custom CSS URL
```

Override `giscus.mapping` in a page's front matter and set the page-level `giscus.term` to choose its discussion identifier. For example, associate comments with a permanent identifier:

```yml
---
title: Example post
giscus:
  mapping: specific
  term: "post-7f01358d-c8ee-43ae-97bc-783ad61f23d6"
---
```

- If the page does not specify `mapping`, it inherits `giscus.mapping` from `params.yml`. You can also set the global mapping to `specific` and provide `giscus.term` for each page that needs comments.
- The `specific` mapping requires a `term`. Generate the identifier once and store it in front matter; keep it when changing the title, directory, or URL. Setting `giscus.strict: 1` in `params.yml` is also recommended.
- Use different terms for pages that need separate discussions. Translations of the same article can reuse a term to share comments.
- With the `number` mapping, `term` is an existing Discussion number, for example `giscus: { mapping: number, term: 123 }`. This mapping does not create discussions automatically.

Notes:

- Giscus is rendered in an iframe and cannot directly inherit global site styles, so it must be themed via `data-theme`.
- If `theme.light` / `theme.dark` uses URL values, the theme checks whether the URL allows CORS access from `https://giscus.app`; if validation fails, it falls back to built-in `light` / `dark`.
- If both `theme` values are empty, it will try to use the built-in Reimu-style CSS themes (to align cursor style, fonts, and static tokens with the site; dynamic tokens like `material_theme` are not supported).
- Local `hugo server` (HTTP, usually without CORS headers) and default `github.io` static hosting commonly fail URL-theme validation; use a CORS-configured asset host (e.g., jsDelivr proxy).

If using [Disqus](https://disqus.com/)  
Please set `disqus.enable` to `true` in `params.yml`, and fill in your `shortname`

```yml
disqus:
  enable: true
  shortname: "your shortname"
  count: true # Whether to enable comment count statistics
```

If using [utterances](https://utteranc.es/)  
Please set `utterances.enable` to `true` in `params.yml` and fill in your own `repo`

```yml
utterances:
  enable: true
  repo: owner/repo # Change this to "Your GitHub Username/The Repository Name" used for storing blog comments
  issue_term: title
  theme: github-light # You can use auto to automatically adapt to dark and light themes
```

If using [beaudar](https://beaudar.lipk.org/)  
Set `beaudar.enable` to `true` in `params.yml` and fill in your own `repo` and `branch`. Then create the [domain whitelist](https://github.com/beaudar/beaudar/blob/master/beaudar.json) in your repository (for Hexo themes, please place this file directly in the `source` directory) and [authorize the installation](https://github.com/apps/beaudar)
```yml
beaudar:
  enable: true
  repo: owner/repo # Change this to "Your GitHub Username/The Repository Name" used for storing blog comments
  branch: main # Change this to your repository branch name
  issue_term: title # Mapping between blog posts and Issues
  issue_number:
  theme: auto # You can use auto to automatically adapt to dark and light themes
  label:
  input_position: top # top/bottom - Position of the comment box, default is top
  comment_order: desc # asc/desc - Comment sorting order, default is desc (newest comments on top)
  keep_theme: # true/false - Save theme settings to the page's sessionStorage, default is true
  loading: # true/false - Clicking the loading icon redirects to the official page
```

</details>
<details>
<summary>Site search</summary>

Search is available without credentials. Reimu builds each language's `algolia.json` from `mainSections` and loads it on demand. Set `excludeFromSearch: true` on individual posts to omit them. Existing Hugo Algolia output definitions still work.

Set `algolia_search.enable`, `appID`, a search-only `apiKey` and `indexName` to use Algolia. Local search remains available if the service fails. Set `local_search.enable: false` to disable the fallback.

</details>
<details>

<summary>Mathematical formulas</summary>

### Mathematical formulas

First, add the following configuration to your outer `hugo.toml`:

```toml
[markup.goldmark.extensions.passthrough]
enable = true
delimiters.block = [["\\[", "\\]"], ["$$", "$$"]]
delimiters.inline = [["\\(", "\\)"], ["$", "$"]]
```

Then, add `math: true` to the front matter of any article where you want to use mathematical formulas:

```yaml
---
math: true
---
```

> Note: Do not enable both KaTeX and MathJax at the same time.

#### KaTeX

If using [KaTeX](https://github.com/KaTeX/KaTeX), set `math.katex.enable` to `true` in `params.yml`:

```yaml
math:
  katex:
    enable: true
```

#### MathJax 4

If using [MathJax](https://www.mathjax.org/), set `math.mathjax.enable` to `true` in `params.yml`. You can add configurations in `options` (since Hugo automatically converts object keys to lowercase, configurations need to be placed in an array to avoid default behavior):

```yaml
math:
  mathjax:
    enable: true
    options: [{}]
```

</details>
<details>
<summary>Mermaid</summary>

### Mermaid

Flow charts are based on [Mermaid](https://mermaid.js.org/#/). Add `mermaid: true` to the front matter of articles where you want to use flow charts:

```yaml
---
mermaid: true
---
```

Besides, you can configure Mermaid in `params.yml`:

```yaml
mermaid:
  zoom: false # whether to enable zooming
```

</details>
<details>
<summary>RSS</summary>

### RSS

You can configure the RSS in `params.yml`.

```yaml
rss:
  limit: 10 # The number of recent articles to be output, write -1 to output all
  showFullContent: false # output full content or description
  showCopyright: false # If true, add copyright to the end of article.
```

</details>

<details>
<summary>Icon</summary>

### Icon

Icons default to using the Iconfont provided by this project:

```yml
icon_font: 4552607_q6arz11dnbh
```

If you want to continue using Font Awesome icons, set `icon_font` to `false`. This will use the corresponding Font Awesome configuration from `vendor.yml`:

```yml
fontawesome:
  high_priority:
    - src: cdn_jsdelivr_npm|@fortawesome/fontawesome-free@7.3.1/css/regular.min.css
    - src: cdn_jsdelivr_npm|@fortawesome/fontawesome-free@7.3.1/css/solid.min.css
  low_priority:
    - src: cdn_jsdelivr_npm|@fortawesome/fontawesome-free@7.3.1/css/brands.min.css
```

</details>

<details>
<summary>Extended features</summary>

### Extended features

#### Back to Top

Enabled by default

```yaml
top:
  enable: true
  position: right # left | right
```

#### Dark Mode

The default setting is `auto`, which automatically switches based on the user's system settings. It can be set to `true` or `false` to change the default state.

```yaml
dark_mode:
  # true means the toggle button is shown
  # false means the toggle button is hidden
  button: true # true | false
  # true means that the dark mode is enabled by default
  # false means that the dark mode is disabled by default
  # auto means that the dark mode is automatically switched according to the system settings
  type: auto # true | false | auto
```

The legacy format `dark_mode: {enable: true|false|auto}` is still supported.

#### Analytics & Site Verification

Disabled by default (injected only in production builds). Supports Baidu Analytics, Google Analytics, Microsoft Clarity, Umami, Cloudflare Web Analytics, and search engine site verification:

```yaml
baidu_analytics: false
google_analytics: false
clarity: false
umami:
  enable: false
  src: "https://cloud.umami.is/script.js"
  website_id: ""
cloudflare_analytics: false

verification:
  google: ""
  bing: ""
  baidu: ""
```

#### Lightbox & Native Auto-Spacing

Enabled by default; toggle in `params.yml`:

```yaml
lightbox:
  enable: true

autospace:
  enable: true # Native CSS text-autospace
```

#### Firework

Enabled by default

```yaml
firework:
  enable: true
  disable_on_mobile: false # whether to disable on mobile devices, which can improve performance
  options: # mouse-firework options
```

For detailed configuration, please check [mouse-firework](https://github.com/D-Sketon/mouse-firework)

#### Service Worker

Disabled by default

```yaml
service_worker:
  enable: false
```

#### Live2D

Disabled by default. Ships with Reimu-adapted UI trigger tips in `assets/live2d/theme-tips.json` (sites can override it via Hugo's asset overlay by placing their own `assets/live2d/theme-tips.json`, or by setting `theme_tips_path` / `tips_path`).

```yaml
live2d:
  enable: false
  position: left # left | right
  disable_on_mobile: true
  model_id: 5 # Shizuku by default
  model_textures_id: 1
  force_default_config: false # true to override previously cached localStorage modelId
  theme_tips_path: "" # empty uses theme built-in assets/live2d/theme-tips.json; set false to disable or provide a custom path/URL
  tips_path: "" # optional custom full tips JSON (seasons, time, default messages, etc.)
  first_open_site: true # show time/referrer greeting when entering the site
  copy_content: true # show tip when copying page text
  back_site: true # show tip when returning to the tab
```

#### Live2D Widgets

Disabled by default

```yaml
live2d_widgets:
  enable: false
  position: left # left | right
```

#### Reimu Cursor

Enabled by default

```yml
reimu_cursor:
  enable: true
  cursor:
    default: ../images/cursor/reimu-cursor-default.png
    pointer: ../images/cursor/reimu-cursor-pointer.png
    text: ../images/cursor/reimu-cursor-text.png
```

#### Responsive Banner

Disabled by default. When enabled and provided with corresponding image sizes and media queries, it can improve mobile LCP to some extent

```yml
banner_srcset:
  enable: false
  srcset:
    - src: "images/banner-600w.webp"
      media: "(max-width: 479px)"
    - src: "images/banner-800w.webp"
      media: "(max-width: 799px)"
    - src: 
        - "/images/banner.avif"
        - "/images/banner.webp" # support array format
      media: "(min-width: 800px)"
```

#### Article Copyright Notice

Disabled by default

```yml
article_copyright:
  enable: false # Show copyright card?
  content:
    author: # true | false Show author in copyright card?
    link: # true | false Show link in copyright card?
    title: # true | false Show title in copyright card?
    date: # true | false Show creation date in copyright card?
    updated: # true | false Show update date in copyright card?
    license: # true | false Show license in copyright card?
    license_type: by-nc-sa # https://creativecommons.org/licenses
```

Additionally, it can be controlled through article front matter, which takes priority over global configuration

```yaml
---
copyright: true # Show copyright card?
---
```

#### Native navigation

Native cross-document transitions follow reduced-motion preferences. Set `navigation.transitions: false` to disable them. The quicklink switch controls browser speculation rules.

Speculative prefetch is off by default. Enable it with `quicklink.enable: true`. Browsers without support keep standard navigation.

#### Paragraph Anchor

Disabled by default

Injects linkable anchor icons into paragraphs, list items, and other block-level elements in the article body. Supports two modes: explicit anchors and auto anchors.

##### Explicit Anchors

Write `{#anchor-xxx}` anywhere inside a Markdown block. The matching element receives `id="anchor-xxx"` and an anchor icon is appended at the end.

```yaml
anchor:
  explicit:
    enable: false    # Whether to enable explicit anchors
    marker: "{#anchor-" # Anchor placeholder prefix; usually no need to change
    prefix: "anchor-"   # Prefix of the generated id; final id = prefix + xxx
```

Example:

```markdown
- [Reference 1](https://example.com) {#anchor-ref1}
```

After rendering, the `<li>` element gets `id="anchor-ref1"`, and adding `#anchor-ref1` to the URL navigates directly to it.

##### Auto Anchors

No manual annotation needed. Automatically derives `id` values for direct child paragraphs (`.article-entry > p`) from their text content: lowercased, special characters replaced with hyphens, and truncated to `length`.

```yaml
anchor:
  auto:
    enable: false # Whether to enable auto anchors
    length: 60    # Maximum length of auto-generated anchor ids
```

> If a paragraph already has an `id` injected by an explicit anchor, the auto anchor will skip it to avoid duplication.

#### Outdated Notice

Disabled by default

```yaml
outdate:
  enable: false
  daysAgo: 180 # How many days old before an article is considered outdated
  message:
    en: This article was last updated on {time}. Please note that the content may no longer be applicable.
    zh-CN: 本文最后更新于 {time}，请注意文中内容可能已不适用。
    zh-TW: 本文最後更新於 {time}，請注意文中內容可能已不適用。
    ja: この記事は最終更新日：{time}。記載内容が現在有効でない可能性がありますのでご注意ください。
```

#### Sponsorship

Disabled by default

```yaml
sponsor:
  enable: false # Show sponsorship QR codes?
  tip: # Sponsorship tip
    zh-CN: 请作者喝杯咖啡吧
    zh-TW: 請作者喝杯咖啡吧
    en: Buy me a coffee
    ja: コーヒーを買ってください
  icon:
    url: "../images/taichi.png" # Sponsor icon path relative to css/main.css
    rotate: true # Rotate icon?
    mask: true # Use image as mask (only show PNG image outline)?
  qr:
    - name: Alipay # QR code name
      src: "sponsor/alipay.jpg" # Example QR code path at static/sponsor/alipay.jpg
```

Can also be controlled through article front matter, which takes priority over global configuration

```yaml
---
sponsor: true # Show sponsorship QR codes?
---
```

#### Share Link / Card (v0.5.0+)

Disabled by default, currently supports `facebook`, `twitter`, `bluesky`, `linkedin`, `reddit`, `weibo`, `qq`, `weixin`.

```yaml
share:
  # - facebook
  # - twitter
  # - bluesky
  # - linkedin
  # - reddit
  # - weibo
  # - qq
  # - weixin
```

For `weixin`, it generates a share card with QR code that can be saved locally and shared to WeChat Moments (Note: if the article cover has cross-origin issues, the screenshot tool may fail to generate cards with images correctly.)

#### Homepage Category Cards (v0.6.0+)

Disabled by default. When enabled, it shows category cards on the homepage as an alternative to the widget categories

```yml
home_categories:
  enable: false # Show homepage category cards?
  content:
    - categories: # Category name (string)
      cover: # Card cover, uses random cover if not specified
    - categories:
      cover:
```

#### Injector (v0.6.3+)

Used to inject custom code, similar to [Hexo#Injector](https://hexo.io/api/injector), supports `head`, `body` and `sidebar` injection

```yaml
injector:
  head_begin: # Inject code snippet right after <head>
  head_end: # Inject code snippet right before </head>
  body_begin: # Inject code snippet right after <body>
  body_end: # Inject code snippet right before </body>
  sidebar_begin: # Inject code snippet right after <aside>
  sidebar_end: # Inject code snippet right before </aside>
```

#### Triangle Badge (v0.13.2+)

Disabled by default. When enabled, it will display a triangle badge in the upper right corner, supporting custom links and icons.

```yaml
triangle_badge:
  enable: false
  icon: github # Same as the icon in the social config
  link: https://github.com/D-Sketon/hugo-theme-reimu
```

</details>

<details>
<summary>Built-in Shortcodes</summary>

### Built-in Shortcodes

#### Media Cards & Players

All media shortcodes include clean `.xml` templates so RSS feeds never leak `<script>` or `<iframe>` elements (see [`exampleSite/content/en/posts/media-shortcodes.md`](./exampleSite/content/en/posts/media-shortcodes.md)):

| Shortcode | Purpose | Example |
| :--- | :--- | :--- |
| `gamescore` | Game review card (IGN / Metacritic / User score) | `{{< gamescore title="Elden Ring" ign="10" mc="96" user="8.2" comment="Review" >}}` |
| `bilibili` | Bilibili video embed (`BV`, `av`/`aid`, multipart `page`/`p`) | `{{< bilibili BV1Ge411V7E2 2 >}}` or `{{< bilibili aid="498363026" p="2" >}}` |
| `netease` | NetEase Cloud Music player (`song`/`playlist`/`album`) | `{{< netease 526468794 2 >}}` or `{{< netease 2265921590 playlist >}}` |
| `music` | Compact audio card (iTunes Lookup or direct audio URL) | `{{< music 6784582944 jp >}}` or `{{< music src="https://..." title="Song" artist="Artist" >}}` |
| `douban` | Douban movie / book / music card (build-time fetch) | `{{< douban 1309125 movie >}}` or `{{< douban "https://book.douban.com/subject/1007305/" >}}` |
| `bgm` | Bangumi subject card (build-time fetch) | `{{< bgm 425998 >}}` or `{{< bgm "https://bgm.tv/subject/425998" >}}` |
| `steam` | Steam store card (localized by site locale) | `{{< steam 1245620 >}}` or `{{< steam "https://store.steampowered.com/app/1245620/" >}}` |
| `tmdb` | TMDB movie / TV card (requires `TMDB_API_KEY` env var) | `{{< tmdb movie 157336 >}}` or `{{< tmdb "https://www.themoviedb.org/tv/1399" >}}` |

#### friendsLink Card

```markdown
{{< friendsLink >}}
{{< friendsLink compact >}}
{{< friendsLink detailed >}}
```

The first parameter `style` (optional) controls the display style: `standard` (default), `compact`, or `detailed`. Directly reads from the `data/friends.yml` file. Use `friends.shuffle` in `params.yml` to randomize the order.

Friend link data format (`data/friends.yml`):

```yaml
- name: D-Sketon
  url: https://d-sketon.top/
  desc: A brief description
  image: https://d-sketon.top/img/icon.png
  badge: Friend # optional, colored badge on the card
  remark: Met via GitHub # optional, extra note below desc
```

#### postLinkCard - Internal Link Card (Not recommended, use Link Card instead)

```markdown
{{<postLinkCard path="?" cover="?" escape="?" >}}
```

Not recommended for use. It is advised to use the `link` shortcode instead.

The first parameter is the article's `path`; the second parameter (optional) is the cover image shown on the card - if set to `auto`, it will automatically use the blog's `banner`; the third parameter (optional, `true | false`) indicates whether the article title should be escaped

#### externalLinkCard - External Link Card (Not recommended, use Link Card instead)

```markdown
{{<externalLinkCard title="?" link="?" cover="?">}}
```

Not recommended for use. It is advised to use the `link` shortcode instead.

The first parameter is the article's title; the second parameter is the external link to the article; the third parameter (optional) is the cover image shown on the card - if set to `auto`, it will automatically use the default cover

#### Heat Map Card Article Heatmap (v0.8.0+)

```markdown
{{< heatMapCard levelStandard="?" >}}
```

The first parameter is the level standard for the heatmap (graded based on the word count of the articles), with the default value being `"1000,5000,10000"`.

#### tagRoulette (v0.12.0+)

```markdown
{{< tagRoulette tags="?" icon="?" >}}
```

tagRoulette is an interactive element that provides a random tag display feature. When the button is clicked, a tag is randomly selected and displayed from a predefined pool of tags.

- tags: Optional parameter specifying the tag pool. Multiple tags should be separated by English commas (,). If not provided, a few example tags will be used by default. Example: `tags="memory decline, loss of expression, increased laziness, numbness, so sleepy"`
- icon: Optional parameter to customize the trigger button's icon. Default: 🕹️ (game controller emoji), can be replaced with any emoji or text, such as 🎲, 🎯, 🔄, etc.

#### alertBlockquote (v0.12.1+)

```markdown
{{< alertBlockquote type="?" >}}
Your content here
{{< /alertBlockquote >}}
```

It is applicable to scenarios where Hugo v0.132.0 or lower cannot use Hugo Blockquote render hooks.

The first parameter is the type of block quote, with the following optional parameters: `note`, `tip`, `important`, `warning`, `danger`

#### Link Card (v0.14.0+)

```markdown
{{< link title="?" link/path="?" cover="?" escape="?" >}}
```

An upgraded version of `externalLinkCard` and `postLinkCard`, recommended for use.

- **title**: The title of the link card. Can be omitted for internal links, in which case the article title will be used automatically.
- **link/path**: The URL of the link. For compatibility, both `link` and `path` can be used, and they have the same effect.
- **cover**: The cover image displayed on the card. If set to `auto`, the blog's `banner` or a default cover will be used automatically.
- **escape**: Whether the article title should be escaped. Values are `true | false`, with `true` as the default.

#### Tabs (v0.14.0+)

```markdown
{{< tabs [activeTab] ["center"] >}}
<!-- tabName -->
Tab content
<!-- tabName -->
Tab content
{{< /tabs >}}
```

Adapted from the next, volantis, and stellar themes, this feature supports creating tabbed switching effects within articles.

- activeTab: Optional parameter, specifies the default active tab index (counting starts from 1). Default is 1.
- "center": Optional parameter, specifies that tab titles should be center-aligned. Default is left-aligned.
- tabName: The title of each tab, must be wrapped in `<!-- tabName -->`. Supports displaying icons using `@` + icon hexadecimal code. Examples:
  - Title only: `<!-- Title -->`
  - Icon only: `<!-- @e60c -->`
  - Icon + Title: `<!-- Title@e60c -->`

#### Gallery Photo Wall (v0.14.0+)

Write two or more Markdown images consecutively in the same paragraph (without blank lines) and the theme automatically renders them as a responsive photo wall with preserved `alt` attributes and PhotoSwipe lightbox support:

```markdown
![alt text 1](image_url1)
![alt text 2](image_url2)
![alt text 3](image_url3)
```

Separate images with a blank line to keep them as standalone images. The legacy `gallery` shortcode remains supported:

```markdown
{{< gallery >}}
![alt text](image_url1)
![alt text](image_url2)
...
{{< /gallery >}}
```

#### grid Grid Layout (v0.14.1+)

```markdown
{{< grid width=? col=? >}}
<!-- cell -->
Content 1
<!-- cell -->
Content 2
<!-- cell -->
Content 3
{{< /grid >}}
```

Display content in a grid layout with responsive design.

- width: Optional parameter, sets the minimum column width, e.g., `300` means a minimum column width of 300px. Default is `240`
- col: Optional parameter, sets a fixed number of columns, e.g., `3` means a fixed 3-column layout. Default is auto column count
- Use `<!-- cell -->` to separate each grid cell, and each cell's content will be rendered independently

#### details Foldable Panel (v0.14.1+)

```markdown
{{< details summary="?" >}}
Content
{{< /details >}}
```

Create a foldable panel in the article.

- summary: Optional parameter, set the title of the foldable panel

#### spoiler (v0.16.1+)

```markdown
{{< spoiler >}}
Hidden content
{{< /spoiler >}}
```

Hide content behind a mask, reveal on hover or click.

</details>

<details>
<summary>Customize theme</summary>

### Customize theme

#### Dynamic Theme Color Adaptation (Experimental Feature in v0.8.0+)

Disabled by default. When enabled, it dynamically generates theme colors based on the dominant color of the article's banner image, following Google's Material You design guidelines.

```yml
material_theme:
  enable: false # true | false
  # HCT dynamic color scheme variant (all 9 Material 3 schemes):
  # tonal_spot (default) | vibrant | expressive | fidelity | content | neutral | monochrome | rainbow | fruit_salad
  scheme: tonal_spot
  # Contrast level in [-1.0, 1.0]: 0.0 (standard), 0.5 (medium), 1.0 (high)
  contrast: 0.0
```

> Note: When this feature is enabled, the `crossorigin="anonymous"` attribute will be added to the `img` element of the banner to fetch the dominant color of the image. Please ensure your image server supports cross-origin access or use a third-party image proxy.

#### Manual Customizing Theme Colors

hugo-theme-reimu supports customizing theme colors through CSS variables. You can customize your theme colors by modifying the CSS variables under the `:root` pseudo-class.

v0.9.0 added `internal_theme` configuration to customize theme colors. You can change the theme colors by modifying the `internal_theme` configuration in `params.yml`. The default theme colors are as follows:

```yaml
internal_theme:
  light:
    --red-0: "#ff0000"
    --red-1: "#ff5252"
    --red-2: "#ff7c7c"
    --red-3: "#ffafaf"
    --red-4: "#ffd0d0"
    --red-5: "#ffecec"
    --red-5-5: "#fff3f3"
    --red-6: "#fff7f7"
    --color-red-6-shadow: "rgba(255, 78, 78, 0.6)"
    --color-red-3-shadow: "rgba(255, 78, 78, 0.3)"

    --highlight-nav: "#f5f5f5"
    --highlight-scrollbar: "#d6d6d6"
    --highlight-background: "#fdfdfd"
    --highlight-selection: "#e9e9e988"
    --highlight-foreground: "#24292e"
    --highlight-comment: "#7d7d7d"
    --highlight-red: "#d73a49"
    --highlight-orange: "#e36209"
    --highlight-green: "#22863a"
    --highlight-aqua: "#005cc5"
    --highlight-blue: "#032f62"
    --highlight-purple: "#6f42c1"
    --highlight-deletion: "#b31d28"
    --highlight-deletion-bg: "#ffeef0"
    --highlight-addition: "#22863a"
    --highlight-addition-bg: "#f0fff4"
  dark:
    --red-4: "rgba(255, 208, 208, 0.5)"
    --red-5: "rgba(255,228,228,0.15)"
    --red-5-5: "rgba(255,236,236,0.05)"
    --red-6: "rgba(255, 243, 243, 0.2)"

    --highlight-nav: "#222830"
    --highlight-scrollbar: "#454d59"
    --highlight-background: "#1e2027"
    --highlight-selection: "#51515155"
    --highlight-foreground: "#c9d1d9"
    --highlight-comment: "#8b949e"
    --highlight-red: "#ff7b72"
    --highlight-orange: "#ffa657"
    --highlight-green: "#7ee787"
    --highlight-aqua: "#a5d6ff"
    --highlight-blue: "#79c0ff"
    --highlight-purple: "#d2a8ff"
    --highlight-deletion: "#ffa198"
    --highlight-deletion-bg: "#490202"
    --highlight-addition: "#7ee787"
    --highlight-addition-bg: "#04260f"
```

#### Customize theme font

You can define Google Fonts through the following configuration:

```yaml
# https://fonts.google.com/
font:
  enable: true # Enable Google Fonts
  article:
    - Mulish
    - Noto Serif SC
  code:
    # - Ubuntu Mono
    # - Source Code Pro
    # - JetBrains Mono
```

v0.2.0 added `local_font` configuration for defining local fonts, which has lower priority than Google Fonts:

```yaml
local_font:
  article:
    - "-apple-system"
    - PingFang SC
    - Microsoft YaHei
    - sans-serif
  code:
    - Menlo
    - Monaco
    - Consolas
    - monospace
```

v0.9.0 added `custom_font` configuration for defining custom fonts, which has the highest priority:

```yaml
custom_font:
  enable: true
  article:
    - css: https://fontsapi.zeoseven.com/292/main/result.css # font css
      name: LXGW WenKai # font name
  code:
```

#### Customizing Icons

##### Header / Sidebar Icons

The `menu` configuration structure changed in v0.1.0, allowing users to customize icons. When icon is empty, it defaults to using the Taichi icon. You can fill in a hexadecimal number to customize the icon, supporting both Font Awesome, icon font and `false`.

v0.10.2 icon supports image path, such as `/avatar/avatar.webp`.

```yaml
menu:
  - name: home
    url: /
    icon: # Default Taichi icon when empty
  - name: archives
    url: /archives
    icon: f0c1 # You can fill in a hexadecimal number to customize the icon. If set to false, no icon will be displayed.
  - name: about
    url: /about
    icon:
  - name: friend
    url: /friend
    icon:
```

##### Footer / Back to Top / Sponsor Icons

v0.1.0 added `icon` configuration to `footer`, `top`, and `sponsor` for customizing icons.

- `url` is the icon path relative to `css/main.css`, so you need to go up one level to find the images folder.
- `rotate` determines whether to rotate the icon, default is `true`.
- `mask` determines whether to use the image as a mask (only showing PNG image outline), default is `true`.

```yaml
footer:
  icon:
    url: "../images/taichi.png" # Path relative to css/main.css. If set to false, no icon will be displayed
    rotate: true
    mask: true

top:
  icon:
    url: "../images/taichi.png"
    rotate: true
    mask: true

sponsor:
  icon:
    url: "../images/taichi.png" # If set to false, no icon will be displayed
    rotate: true
    mask: true
```

##### Loading Icon

v0.1.0 added `icon` configuration to `preloader` for customizing the loading icon. When icon is empty, it defaults to using inline SVG (ensuring first-screen loading speed). You can enter a link to customize the loading icon.

It's not recommended to use large icons to avoid affecting loading speed.

```yaml
preloader:
  enable: true
  text:
    zh-CN: 少女祈祷中...
    zh-TW: 少女祈禱中...
    en: Loading...
    ja: 少女祈祷中...
  icon: # Default uses inline SVG when empty, you can enter a link like '/images/taichi.png'
  rotate: true
```

##### Anchor Icon

v0.1.0 added `anchor_icon` configuration for customizing anchor icons. Default uses the `#` icon. You can fill in a hexadecimal number to customize the icon, supporting both Font Awesome and icon font.

```yaml
anchor_icon: # Default uses # icon when empty
```

v0.11.0 `anchor_icon` supports passing `false` to hide anchor icon

##### Cursor Icon (v0.5.0+)

v0.5.0 added `reimu_cursor.cursor` configuration for customizing the cursor icon. You can fill in a path relative to `css/main.css` to customize the cursor icon.

```yaml
reimu_cursor:
  enable: true
  cursor:
    default: ../images/cursor/reimu-cursor-default.png
    pointer: ../images/cursor/reimu-cursor-pointer.png
    text: ../images/cursor/reimu-cursor-text.png
```

#### Custom Scroll Animation

Based on [AOS.js](https://github.com/D-Sketon/aos.js) scroll animation effects, default is `true`, you can enable or disable through the following configuration, and set different animation effects for different pages.

```yaml
animation:
  enable: true
  options:
    header:
    home:
    article:
    archive:
```

**Available Animation Effects:**

- **Fade**: fade, fade-up, fade-down, fade-left, fade-right, fade-up-right, fade-up-left, fade-down-right, fade-down-left
- **Flip**: flip-up, flip-down, flip-left, flip-right
- **Slide**: slide-up, slide-down, slide-left, slide-right
- **Zoom**: zoom-in, zoom-in-up, zoom-in-down, zoom-in-left, zoom-in-right, zoom-out, zoom-out-up, zoom-out-down, zoom-out-left, zoom-out-right

#### Custom Styles

You can customize the maximum width of the main content area by modifying `layout.max_width`, default is `1350px`.

```yaml
layout:
  max_width: 1350px # Maximum width of the main content area
```

</details>

<details>
<summary>Vendor</summary>

`vendor` is used to store third-party resources such as Font Awesome, Iconfont, katex, mathjax, etc.

The `vendor` structure in hugo-theme-reimu is very flexible and supports the following formats:

- `:cdn|:package@:version/:file`: Uses CDN acceleration, for example `cdn_jsdelivr_gh|katex@0.13.11/dist/katex.min.css`. The `:cdn` can be configured in `vendor`. Currently includes the following CDN sources:
  ```yaml
  cdn_jsdelivr_gh: https://cdn.jsdelivr.net/gh/ # GitHub acceleration only
  cdn_jsdelivr_npm: https://cdn.jsdelivr.net/npm/ # NPM acceleration only
  fastly_jsdelivr_gh: https://fastly.jsdelivr.net/gh/ # GitHub acceleration only
  fastly_jsdelivr_npm: https://fastly.jsdelivr.net/npm/ # NPM acceleration only
  unpkg: https://unpkg.com/ # NPM acceleration only
  webcache: https://npm.webcache.cn/ # NPM acceleration only
  local: /resources/ # Local resources
  ```
  Users can switch CDN sources based on their network conditions.
- Starting with `https://:path`: Uses absolute links directly, such as `https://cdn.jsdelivr.net/npm/katex@0.13.11/dist/katex.min.css`
- Starting with `:path`: Local resources. You can place resources in the `static` folder, then reference them using paths like `katex.min.css`

Additionally, `vendor` supports SRI (Subresource Integrity) verification. You can use `SHA-384` in `vendor` to verify resource integrity, for example:

```yaml
js:
  motion: # Using SRI verification
    src: cdn_jsdelivr_npm|motion@15.0.3/dist/motion.js
    integrity: sha384-rVNbiu5RyqVMla9qSIxxjT+ZfjWVul+pERGTqwEBgQRRHfZT+2md5BvDpQ11LFIs
  mermaid: cdn_jsdelivr_npm|mermaid@13.0.0/dist/mermaid.min.js # Without SRI verification
```

Both formats are supported. It's recommended to use SRI verification for external CDN resources to ensure resource integrity.

</details>

<details>
<summary>Front-matter Fields</summary>

### Front-matter Fields

| meta        | Description                                                                | Type                                               | Value Logic                               | Version       |
| ----------- | -------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------- | ------------- |
| title       | Title                                                                      | `string`                                           | -                                         | Hugo Built-in |
| date        | Article creation time                                                      | `datetime`                                         | -                                         | Hugo Built-in |
| lastmod     | Article last modified time                                                 | `datetime`                                         | -                                         | Hugo Built-in |
| summary     | Article summary                                                            | `string`                                           | -                                         | Hugo Built-in |
| weight      | Article weight, used for sorting/pinning                                   | `int`                                              | -                                         | Hugo Built-in |
| cover       | Article cover                                                              | `https://example.com \| false \| rgb(255,117,117)` | -                                         | 0.0.1         |
| categories  | Article categories                                                         | `string[]`                                         | -                                         | 0.0.1         |
| tags        | Article tags                                                               | `string[]`                                         | -                                         | 0.0.1         |
| description | Article description                                                        | `string`                                           | -                                         | 0.0.1         |
| mermaid     | Whether to enable mermaid (requires configuration with `mermaid` settings) | `boolean`                                          | `false`                                   | 0.0.1         |
| math        | Whether to enable LaTeX (requires configuration with `math` settings)      | `boolean`                                          | `false`                                   | 0.0.1         |
| link        | Directs the article to an external link                                    | `string`                                           | -                                         | 0.0.1         |
| copyright   | Whether to enable article copyright notice                                 | `boolean`                                          | Defaults to global config if not provided | 0.0.1         |
| sponsor     | Whether to enable article sponsorship                                      | `boolean`                                          | Defaults to global config if not provided | 0.0.1         |
| comments    | Whether to enable article comments                                         | `boolean`                                          | Defaults to global config if not provided | 0.0.1         |
| photos      | Article photo gallery                                                      | `string[]`                                         | -                                         | 0.0.1         |
| sidebar     | Article sidebar position                                                   | `false \| 'left' \| 'right'`                     | Defaults to global config if not provided | 0.5.0         |
| toc         | Whether to enable article table of contents                                | `boolean`                                          | Defaults to global config if not provided | 0.7.0         |
| outdated    | Whether the article is outdated                                            | `boolean`                                          | Defaults to global config if not provided | 0.13.1        |
| author      | Article author (used for article copyright and sharing cards)              | `string`                                           | Defaults to global config if not provided | 0.13.2        |
| keywords    | Article keywords for SEO                                                   | `string[] \| string`                               | Defaults to global config if not provided | 0.13.4        |
| banner      | Article banner                                                             | `https://example.com \| false \| rgb(255,117,117)` | -                                         | 0.15.2        |
</details>

## Contributors

- **Fork Maintainer & Contributor**: [@techstay](https://github.com/techstay) ([techstay/hugo-theme-reimu](https://github.com/techstay/hugo-theme-reimu))
- **Upstream Contributors**:

[![](https://contributors-img.web.app/image?repo=D-Sketon/hugo-theme-reimu)](https://github.com/D-Sketon/hugo-theme-reimu/graphs/contributors)

## License

MIT

## Deployment and dependency checks

Set `adsense.enable` and `adsense.client` under site params to enable AdSense. Remove previous manual ad scripts. Set `HUGO_DEPLOY_ENV=preview` for preview builds to omit ads, analytics and visitor counts.

Run `node <theme>/scripts/sync-algolia.mjs --dry-run` from the built site root. Supply `ALGOLIA_APP_ID` and `ALGOLIA_WRITE_API_KEY` only in private deployment settings. Automatic writes require Vercel or Netlify production, or `ALGOLIA_SYNC_PRODUCTION=true` on other runners. Use `--force` only for intentional manual uploads.

Run `node scripts/check-dependencies.mjs` from the theme root to check npm versions and CDN integrity. The weekly workflow reports drift without publishing changes.

Use `node scripts/check-dependencies.mjs --site ../my-blog` to include site YAML and TOML CDN pins. Deprecated direct packages, inconsistent pins, stale versions and failed integrity checks fail the audit. Packages without a stable release for two years, selected polyfills and older child dependency ranges are advisory. These checks examine declarations, not the contents of prebuilt bundles.

Use `examples/vercel.json` for a module deployment. Merge the optional `examples/markup.toml` into the site config and enable raw HTML only for trusted content. From the site root, `node <theme>/scripts/build.mjs --dry-run` builds and checks `public/search-manifest.json` without uploading. Only enabled indexes are included. The upload key needs permission to copy settings, synonyms and rules, write temporary indexes, move them and delete failed staging indexes.

Set `BROWSER_TEST=1` when running `node tests/site.mjs` from the theme to include Chrome checks via uv and Playwright.

Run `node <theme>/scripts/media-search.mjs --help` in the site directory. Waline accepts pack names or complete URLs. Set `MERMAID_FIXTURE` to a local copy of the pinned Mermaid bundle for offline diagram tests.
