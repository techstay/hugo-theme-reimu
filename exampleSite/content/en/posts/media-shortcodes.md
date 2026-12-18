---
title: "Media, Game & Embed Shortcodes"
date: 2026-01-18T09:00:00+08:00
categories: ["Shortcodes"]
tags: ["Media", "Games", "Music"]
description: "Offline-rendered cards for gamescore, douban, bgm, steam, tmdb, and music alongside Bilibili and NetEase Cloud Music embeds."
---

This post demonstrates every media and entertainment shortcode in `hugo-theme-reimu`. Cards that support live build-time API lookup (`douban`, `bgm`, `steam`, `tmdb`, `music`) are rendered here in **offline manual mode** so builds stay fast and deterministic even without network access, followed by their auto-fetch syntax.

## Game Score Card

{{< gamescore title="Elden Ring" ign="10" mc="96" mc_user="8.2" platform="PC / PS5 / Xbox" cover="/images/gallery-shrine.svg" comment="Landmark open-world action RPG with dense exploration and memorable boss design." >}}

## Douban Card (Movie / Book / Music)

{{< douban id="1309125" type="movie" title="The Eye 2" rating="6.2" count="48210" subtitle="2004 / Hong Kong / Drama · Horror" cover="/images/cover-media.svg" >}}

Live build-time lookup syntax:

```text
{{</* douban 1309125 */>}}
{{</* douban "https://book.douban.com/subject/1007305/" */>}}
```

## Bangumi Card

{{< bgm id="253" type="Anime" title="Cowboy Bebop" rating="9.1" count="15600" subtitle="1998-10-23 / Sunrise / 26 Episodes" cover="/images/cover-media.svg" >}}

Live build-time lookup syntax:

```text
{{</* bgm 253 */>}}
{{</* bgm "https://bgm.tv/subject/253" */>}}
```

## Steam Game Card

{{< steam id="1245620" title="ELDEN RING" review="Very Positive (92%)" mc="94" subtitle="2022-02-25 · Action / RPG · FromSoftware" cover="/images/cover-steam.svg" >}}

Live build-time lookup syntax:

```text
{{</* steam 1245620 */>}}
{{</* steam "https://store.steampowered.com/app/1245620/" */>}}
```

## TMDB Card (Movie / TV)

{{< tmdb id="27205" type="movie" title="Inception" rating="8.4" count="36500" subtitle="2010-07-15 · Action / Sci-Fi / Adventure" cover="/images/cover-media.svg" >}}

Live build-time lookup syntax (requires `TMDB_API_KEY` or `HUGO_TMDB_API_KEY`):

```text
{{</* tmdb 27205 */>}}
{{</* tmdb 1396 tv */>}}
```

## Compact Music Player

Direct audio source mode (works offline without calling the iTunes API):

{{< music id="6784582944" country="jp" src="https://example.org/audio/demo-preview.m4a" title="Shrine Evening Breeze" artist="Reimu Demo Ensemble" cover="/images/gallery-shrine.svg" link="https://music.apple.com/jp/song/6784582944" >}}

Apple Music auto-lookup syntax:

```text
{{</* music 6784582944 jp */>}}
{{</* music "https://music.apple.com/jp/album/example/123?i=6784582944" */>}}
```

## Bilibili & NetEase Cloud Music Embeds

Responsive Bilibili player (`BV` ID or `aid` + `p`):

{{< bilibili BV1Ge411V7E2 >}}

NetEase Cloud Music playlist / track player:

{{< netease 2265921590 0 >}}
