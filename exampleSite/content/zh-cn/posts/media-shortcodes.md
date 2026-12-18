---
title: "媒体、游戏与播放器短代码"
date: 2026-01-18T09:00:00+08:00
categories: ["短代码"]
tags: ["媒体", "游戏", "音乐"]
description: "展示离线手填模式下的 gamescore、douban、bgm、steam、tmdb、music 卡片，以及 Bilibili 与网易云音乐嵌入播放器。"
---

本文汇总演示 `hugo-theme-reimu` 内置的全部影音、游戏评分与播放器短代码。支持构建期拉取远端信息的卡片（`douban`、`bgm`、`steam`、`tmdb`、`music`）在此均采用**离线手填参数**渲染，确保无网络环境也能稳定构建，同时在每节附带联网自动拉取语法。

## 游戏评分卡片

{{< gamescore title="艾尔登法环" ign="10" mc="96" mc_user="8.2" platform="PC / PS5 / Xbox" cover="/images/gallery-shrine.svg" comment="箱庭探索密度与宏大开放世界结合的标杆动作角色扮演作品。" >}}

## 豆瓣卡片（电影 / 图书 / 音乐）

{{< douban id="1309125" type="movie" title="见鬼2" rating="6.2" count="48210" subtitle="2004 / 中国香港 / 剧情 · 恐怖" cover="/images/cover-media.svg" >}}

构建期自动拉取语法：

```text
{{</* douban 1309125 */>}}
{{</* douban "https://book.douban.com/subject/1007305/" */>}}
```

## Bangumi 卡片

{{< bgm id="253" type="动画" title="星际牛仔" rating="9.1" count="15600" subtitle="1998-10-23 / SUNRISE / 全26话" cover="/images/cover-media.svg" >}}

构建期自动拉取语法：

```text
{{</* bgm 253 */>}}
{{</* bgm "https://bgm.tv/subject/253" */>}}
```

## Steam 游戏卡片

{{< steam id="1245620" title="艾尔登法环" review="特别好评 (92%)" mc="94" subtitle="2022-02-25 · 动作 / 角色扮演 · FromSoftware" cover="/images/cover-steam.svg" >}}

构建期自动拉取语法：

```text
{{</* steam 1245620 */>}}
{{</* steam "https://store.steampowered.com/app/1245620/" */>}}
```

## TMDB 影视卡片

{{< tmdb id="27205" type="movie" title="盗梦空间" rating="8.4" count="36500" subtitle="2010-07-15 · 动作 / 科幻 / 冒险" cover="/images/cover-media.svg" >}}

构建期自动拉取语法（需配置环境变量 `TMDB_API_KEY` 或 `HUGO_TMDB_API_KEY`）：

```text
{{</* tmdb 27205 */>}}
{{</* tmdb 1396 tv */>}}
```

## 紧凑音乐播放器

直连音频模式（提供 `src` 时跳过 iTunes API 请求，可纯离线构建）：

{{< music id="6784582944" country="jp" src="https://example.org/audio/demo-preview.m4a" title="神社晚风" artist="Reimu 示例乐团" cover="/images/gallery-shrine.svg" link="https://music.apple.com/jp/song/6784582944" >}}

Apple Music 自动查询语法：

```text
{{</* music 6784582944 jp */>}}
{{</* music "https://music.apple.com/jp/album/example/123?i=6784582944" */>}}
```

## Bilibili 与网易云音乐嵌入

响应式 Bilibili 播放器（支持 `BV` 号或 `aid` + `p`）：

{{< bilibili BV1Ge411V7E2 >}}

网易云音乐歌单 / 单曲外链播放器：

{{< netease 2265921590 0 >}}
