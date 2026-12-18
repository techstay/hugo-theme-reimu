#!/usr/bin/env node
/**
 * Search Douban, Steam, Bangumi, TMDB, NetEase Cloud Music, and iTunes by keyword and output ready-to-paste Hugo shortcodes.
 *
 * Usage:
 *   node scripts/media-search.mjs douban <keyword> [--type movie|book|music] [--limit 5]
 *   node scripts/media-search.mjs steam <keyword> [--limit 5]
 *   node scripts/media-search.mjs bgm <keyword> [--type anime|book|music|game|real] [--limit 5]
 *   node scripts/media-search.mjs tmdb <keyword> [--type movie|tv|multi] [--limit 5]
 *   node scripts/media-search.mjs netease <keyword> [--type song|album|playlist] [--limit 5]
 *   node scripts/media-search.mjs itunes <keyword> [--country jp|hk|tw|us] [--limit 5]
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const repoRoot = process.cwd();

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      flags.help = true;
    } else if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("-")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function printHelp() {
  console.log(`用法:
  node scripts/media-search.mjs <子命令> <关键词> [选项]

子命令:
  douban   搜索豆瓣条目 (--type movie|book|music，默认 movie)
  steam    搜索 Steam 游戏
  bgm      搜索 Bangumi 条目 (--type anime|book|music|game|real，默认全部)
  tmdb     搜索 TMDB 影视 (--type movie|tv|multi，默认 multi，需配置 TMDB_API_KEY)
  netease  搜索网易云音乐 (--type song|album|playlist，默认 song)
  itunes   搜索 iTunes / Apple Music 歌曲，别名 music (--country jp|hk|tw|us，默认 jp)

通用选项:
  --limit <N>   返回条数上限（默认 5）
  -h, --help    显示帮助信息

示例:
  node scripts/media-search.mjs douban "见鬼2"
  node scripts/media-search.mjs douban "红楼梦" --type book
  node scripts/media-search.mjs steam "Elden Ring"
  node scripts/media-search.mjs bgm "星际牛仔" --type anime
  node scripts/media-search.mjs tmdb "盗梦空间"
  node scripts/media-search.mjs netease "imase NIGHT DANCER"
  node scripts/media-search.mjs itunes "イチジク煙 ずっと真夜中でいいのに"
  node scripts/media-search.mjs music "晴天 周杰伦" --country hk`);
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} (${url})`);
  }
  return res.json();
}

function printResults(items) {
  if (!items.length) {
    console.log("未找到匹配条目。");
    return;
  }
  items.forEach((item, idx) => {
    console.log(`[${idx + 1}] ${item.title}${item.meta ? ` (${item.meta})` : ""}`);
    console.log(`    URL: ${item.url}`);
    console.log(`    短代码: ${item.shortcode}`);
  });
}

async function searchDouban(query, type = "movie", limit = 5) {
  const validTypes = new Set(["movie", "book", "music"]);
  if (!validTypes.has(type)) {
    throw new Error(`豆瓣不支持 --type=${type}，可选: movie, book, music`);
  }
  const url = `https://m.douban.com/rexxar/api/v2/search?q=${encodeURIComponent(query)}&type=${encodeURIComponent(type)}`;
  const data = await fetchJson(url, {
    Referer: "https://m.douban.com/",
    "User-Agent":
      "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
  });

  const list = Array.isArray(data?.subjects?.items) ? data.subjects.items : [];
  const items = list.slice(0, limit).map((row) => {
    const t = row.target ?? {};
    const id = String(row.target_id ?? t.id ?? "").trim();
    const rawType = row.target_type || type;
    const subjectType = rawType === "tv" ? "movie" : rawType;
    const host = `${subjectType}.douban.com`;
    const rating = t.rating?.value ? `★ ${Number(t.rating.value).toFixed(1)}` : "";
    const metaParts = [row.type_name, t.year, rating].filter(Boolean);
    const sc = subjectType === "movie" ? `{{< douban ${id} >}}` : `{{< douban ${id} ${subjectType} >}}`;
    return {
      title: t.title || `#${id}`,
      meta: metaParts.join(" · "),
      url: `https://${host}/subject/${id}/`,
      shortcode: sc,
    };
  });
  printResults(items);
}

async function searchSteam(query, limit = 5) {
  const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=schinese&cc=CN`;
  const data = await fetchJson(url, { "User-Agent": "Mozilla/5.0" });
  const list = Array.isArray(data?.items) ? data.items : [];
  const items = list.slice(0, limit).map((row) => {
    const id = String(row.id ?? "").trim();
    let price = "";
    if (row.price?.final !== undefined) {
      price = row.price.final === 0 ? "免费" : `¥${(row.price.final / 100).toFixed(0)}`;
    }
    return {
      title: row.name || `#${id}`,
      meta: [price, `AppID: ${id}`].filter(Boolean).join(" · "),
      url: `https://store.steampowered.com/app/${id}/`,
      shortcode: `{{< steam ${id} >}}`,
    };
  });
  printResults(items);
}

async function searchBangumi(query, typeName = "", limit = 5) {
  const typeMap = {
    book: 1,
    anime: 2,
    music: 3,
    game: 4,
    real: 6,
  };
  const typeLabels = {
    1: "书籍",
    2: "动画",
    3: "音乐",
    4: "游戏",
    6: "三次元",
  };
  let typeQuery = "";
  if (typeName) {
    if (!(typeName in typeMap)) {
      throw new Error(`Bangumi 不支持 --type=${typeName}，可选: book, anime, music, game, real`);
    }
    typeQuery = `&type=${typeMap[typeName]}`;
  }
  const url = `https://api.bgm.tv/search/subject/${encodeURIComponent(query)}?responseGroup=small${typeQuery}&max_results=${limit}`;
  const data = await fetchJson(url, {
    "User-Agent": process.env.MEDIA_SEARCH_UA || "hugo-theme-reimu/1.0 (https://github.com/techstay/hugo-theme-reimu)",
  });
  const list = Array.isArray(data?.list) ? data.list : [];
  const items = list.slice(0, limit).map((row) => {
    const id = String(row.id ?? "").trim();
    const title = row.name_cn || row.name || `#${id}`;
    const label = typeLabels[row.type] || "";
    const meta = [label, row.air_date, row.name_cn && row.name !== row.name_cn ? row.name : ""]
      .filter(Boolean)
      .join(" · ");
    return {
      title,
      meta,
      url: row.url || `https://bgm.tv/subject/${id}`,
      shortcode: `{{< bgm ${id} >}}`,
    };
  });
  printResults(items);
}

async function searchTmdb(query, type = "multi", limit = 5) {
  const validTypes = new Set(["movie", "tv", "multi"]);
  if (!validTypes.has(type)) {
    throw new Error(`TMDB 不支持 --type=${type}，可选: movie, tv, multi`);
  }
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("未检测到 TMDB_API_KEY 环境变量（请在 .env 中配置 TMDB_API_KEY）");
  }
  const isBearer = apiKey.includes(".");
  const baseUrl = `https://api.themoviedb.org/3/search/${type}?language=zh-CN&query=${encodeURIComponent(query)}`;
  const url = isBearer ? baseUrl : `${baseUrl}&api_key=${encodeURIComponent(apiKey)}`;
  const headers = isBearer ? { Authorization: `Bearer ${apiKey}` } : {};
  const data = await fetchJson(url, headers);
  const list = Array.isArray(data?.results) ? data.results : [];
  const items = list
    .filter((row) => row.media_type !== "person")
    .slice(0, limit)
    .map((row) => {
      const id = String(row.id ?? "").trim();
      const mediaType = type === "multi" ? row.media_type || "movie" : type;
      const title = row.title || row.name || `#${id}`;
      const date = row.release_date || row.first_air_date || "";
      const score = row.vote_average ? `★ ${Number(row.vote_average).toFixed(1)}` : "";
      const sc = mediaType === "movie" ? `{{< tmdb ${id} >}}` : `{{< tmdb ${id} ${mediaType} >}}`;
      return {
        title,
        meta: [mediaType === "tv" ? "剧集" : "电影", date, score].filter(Boolean).join(" · "),
        url: `https://www.themoviedb.org/${mediaType}/${id}`,
        shortcode: sc,
      };
    });
  printResults(items);
}

async function searchNetease(query, type = "song", limit = 5) {
  const typeConfig = {
    song: { apiType: 1, key: "songs", label: "歌曲" },
    album: { apiType: 10, key: "albums", label: "专辑" },
    playlist: { apiType: 1000, key: "playlists", label: "歌单" },
  };
  const cfg = typeConfig[type];
  if (!cfg) {
    throw new Error(`网易云不支持 --type=${type}，可选: song, album, playlist`);
  }
  const url = `https://music.163.com/api/search/get/web?s=${encodeURIComponent(query)}&type=${cfg.apiType}&offset=0&total=true&limit=${limit}`;
  const data = await fetchJson(url, {
    Referer: "https://music.163.com/",
    "User-Agent": "Mozilla/5.0",
  });
  const list = Array.isArray(data?.result?.[cfg.key]) ? data.result[cfg.key] : [];
  const items = list.slice(0, limit).map((row) => {
    const id = String(row.id ?? "").trim();
    let meta = "";
    if (type === "song") {
      const artists = (row.artists || []).map((a) => a.name).filter(Boolean).join(" / ");
      const album = row.album?.name ? `《${row.album.name}》` : "";
      meta = [cfg.label, artists, album].filter(Boolean).join(" · ");
    } else if (type === "album") {
      const artist = row.artist?.name || "";
      meta = [cfg.label, artist, row.size ? `${row.size} 首` : ""].filter(Boolean).join(" · ");
    } else {
      const creator = row.creator?.nickname || "";
      meta = [cfg.label, creator, row.trackCount ? `${row.trackCount} 首` : ""].filter(Boolean).join(" · ");
    }
    const shortcode = type === "song" ? `{{< netease ${id} >}}` : `{{< netease ${id} ${type} >}}`;
    return {
      title: row.name || `#${id}`,
      meta,
      url: `https://music.163.com/#/${type}?id=${id}`,
      shortcode,
    };
  });
  printResults(items);
}

async function searchItunes(query, country = "jp", limit = 5) {
  if (!/^[a-z]{2}$/.test(country)) {
    throw new Error(`iTunes 不支持 --country=${country}，需为两位国家/地区代码（如 jp, hk, tw, us）`);
  }
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&country=${encodeURIComponent(country)}&limit=${limit}`;
  const data = await fetchJson(url, { "User-Agent": "Mozilla/5.0" });
  const list = Array.isArray(data?.results) ? data.results : [];
  const items = list.slice(0, limit).map((row) => {
    const id = String(row.trackId ?? "").trim();
    const year = row.releaseDate ? String(row.releaseDate).slice(0, 4) : "";
    const album = row.collectionName ? `《${row.collectionName}》` : "";
    const preview = row.previewUrl ? "可试听" : "无试听";
    const meta = [row.artistName, album, year, preview].filter(Boolean).join(" · ");
    const shortcode = country === "jp" ? `{{< music ${id} >}}` : `{{< music ${id} ${country} >}}`;
    return {
      title: row.trackName || `#${id}`,
      meta,
      url: row.trackViewUrl || `https://music.apple.com/${country}/song/${id}`,
      shortcode,
    };
  });
  printResults(items);
}

async function main() {
  loadDotEnv(resolve(repoRoot, ".env"));
  loadDotEnv(resolve(repoRoot, ".agents/skills/new-article/scripts/.env"));
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [subcommand, ...rest] = positionals;
  const query = rest.join(" ").trim();

  if (flags.help || !subcommand) {
    printHelp();
    process.exit(flags.help ? 0 : 1);
  }
  if (!query) {
    console.error("错误: 请提供搜索关键词。");
    printHelp();
    process.exit(1);
  }

  const limit = Math.max(1, Math.min(20, Number.parseInt(String(flags.limit ?? "5"), 10) || 5));
  const type = typeof flags.type === "string" ? flags.type.toLowerCase() : undefined;
  const country = typeof flags.country === "string" ? flags.country.toLowerCase() : undefined;

  switch (subcommand.toLowerCase()) {
    case "douban":
      await searchDouban(query, type ?? "movie", limit);
      break;
    case "steam":
      await searchSteam(query, limit);
      break;
    case "bgm":
    case "bangumi":
      await searchBangumi(query, type ?? "", limit);
      break;
    case "tmdb":
      await searchTmdb(query, type ?? "multi", limit);
      break;
    case "netease":
      await searchNetease(query, type ?? "song", limit);
      break;
    case "itunes":
    case "music":
      await searchItunes(query, country ?? "jp", limit);
      break;
    default:
      console.error(`未知子命令: ${subcommand}`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(`查询失败: ${err.message}`);
  process.exit(1);
});
