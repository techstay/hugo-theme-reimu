import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cwd = mkdtempSync(join(tmpdir(), "reimu-site-"));
const theme = fileURLToPath(new URL("../", import.meta.url)).replaceAll("\\", "/");
const write = (path, value) => writeFileSync(join(cwd, path), value);
const read = (path) => readFileSync(join(cwd, "public", path), "utf8");
function build(environment) {
  execFileSync("hugo", ["--minify", "--panicOnWarning"], {
    cwd, stdio: "inherit", env: { ...process.env, HUGO_DEPLOY_ENV: environment },
  });
}

try {
  mkdirSync(join(cwd, "content/posts"), { recursive: true });
  mkdirSync(join(cwd, "data"));
  write("data/covers.yml", '["/cover.jpg"]');
  write("data/friends.yml", "[]");
  write("content/posts/sample.md", "---\ntitle: Sample\n---\nHello world");
  write("content/posts/extra.md", "---\ntitle: Extra\nexcludeFromSearch: true\n---\nOther");
  const module = "github.com/techstay/hugo-theme-reimu";
  write("go.mod", "module example.org/demo\n\ngo 1.24.0\nrequire " + module + " v0.0.0\nreplace " + module + ' => "' + theme + '"\n');
  const config = 'baseURL = "https://example.org/demo/"\ntitle = "Demo"\n[[module.imports]]\npath = "' + module + '"\n';
  write("hugo.toml", config);
  build("production");
  assert.ok(read("posts/index.html").includes("Sample"));
  const home = read("index.html");
  assert.doesNotMatch(home, /href=["']?\/demo\/(?:about|archives|friend)|avatar\/avatar.webp/);
  assert.ok(home.includes("/demo/posts/") && home.includes("/demo/images/taichi.png"));
  assert.deepEqual(JSON.parse(read("search-manifest.json")).indexes, []);
  const posts = JSON.parse(read("algolia.json"));
  assert.deepEqual(posts.map(post => post.title), ["Sample"]);
  assert.equal(posts[0].permalink, "/demo/posts/sample/");
  assert.match(read("index.html"), /localURL:"\/demo\/algolia.json"/);
  assert.doesNotMatch(read("index.html"), /adsbygoogle|algoliasearch@/);

  write("content/posts/sample.md", [
    "---",
    "title: Sample & Test",
    "mermaid: true",
    "---",
    "```js",
    "const x = 1;",
    "```",
    "",
    "```mermaid",
    "graph LR",
    "A --> B",
    "```",
    "",
    '{{< gamescore title="Demo" ign="9" mc="90" >}}',
    "{{< bilibili BV1Ge411V7E2 >}}",
    '{{< bilibili aid="498363026" p="2" >}}',
    "{{< netease 2265921590 0 >}}",
    '{{< netease id="987654" type="1" >}}',
    '{{< music id="123456" country="jp" src="https://example.org/demo.m4a" title="Track" artist="Artist" >}}',
  ].join("\n"));
  write("hugo.toml", config + [
    "[params]",
    'favicon = "custom-favicon.ico"',
    'apple_touch_icon = "apple-touch.png"',
    'share = ["twitter", "weixin"]',
    "[params.verification]", 'google = "g-verify-token"',
    "[params.subtitle.typing]", "enable = true", 'strings = ["Hello Reimu"]',
    "[params.lightbox]", "enable = false",
    "[params.rss]", "showFullContent = true",
    "[params.clipboard.copyright]", "enable = true", 'license_type = "by-nc-nd"',
    "[params.umami]", "enable = true", 'src = "https://umami.example.org/script.js"', 'website_id = "site-123"',
    "[params.cloudflare_analytics]", "enable = true", 'token = "cf-token-123"',
    "[params.service_worker]", "enable = true",
    "[params.mermaid]", "zoom = true",
    "[params.adsense]", "enable = true", 'client = "ca-pub-1234567890123456"',
    "[params.waline]", "enable = true", 'serverURL = "https://comments.example.org"',
    "[params.material_theme]", "enable = true", 'scheme = "vibrant"', "contrast = 0.25",
    "[params.live2d]", "enable = true", "model_id = 5", "force_default_config = true",
  ].join("\n"));
  build("production");
  const prodHome = read("index.html");
  assert.equal(prodHome.match(/adsbygoogle\.js/g)?.length, 1);
  assert.match(prodHome, /google-site-verification.*g-verify-token/);
  assert.match(prodHome, /custom-favicon\.ico/);
  assert.match(prodHome, /apple-touch\.png/);
  assert.match(prodHome, /umami\.example\.org\/script\.js/);
  assert.match(prodHome, /cloudflareinsights\.com\/beacon\.min\.js/);
  assert.match(prodHome, /subtitle_typing/);
  assert.doesNotMatch(prodHome, /typed\.umd\.js|pace-js|pangu\.min\.js|g\+:profile_link/);
  const themeTipsMatch = prodHome.match(/"?themeTipsPath"?:"(\/demo\/live2d\/theme-tips\.[^"]+\.json)"/);
  assert.ok(themeTipsMatch, "Expected fingerprinted themeTipsPath in Live2D init config");
  assert.match(prodHome, /"?firstOpenSite"?:(?:true|!0)/);
  assert.match(prodHome, /"?copyContent"?:(?:true|!0)/);
  assert.match(prodHome, /"?backSite"?:(?:true|!0)/);
  assert.match(prodHome, /"?modelId"?:5/);
  const themeTips = JSON.parse(read(themeTipsMatch[1].slice("/demo/".length)));
  assert.ok(Array.isArray(themeTips.mouseover) && themeTips.mouseover.length >= 30);
  assert.ok(Array.isArray(themeTips.click) && themeTips.click.length >= 10);
  const mouseoverSelectors = new Set(themeTips.mouseover.map((entry) => entry.selector));
  assert.ok(mouseoverSelectors.has("#nav-search-btn"));
  assert.ok(mouseoverSelectors.has("#nav-sun-btn"));
  assert.ok(mouseoverSelectors.has(".code-copy"));
  assert.ok(mouseoverSelectors.has(".sidebar-top, .sidebar-top *"));
  const article = read("posts/sample/index.html");
  assert.match(article, /waline-comment/);
  assert.match(article, /@waline\/emojis@[\d.]+\/weibo/);
  assert.match(article, /reimuDiagram/);
  assert.match(article, /mermaid@13\.0\.0/);
  assert.match(article, /class="?highlight"?/);
  assert.match(article, /class="?chroma"?/);
  assert.doesNotMatch(article, /background-color:#272822/);
  assert.doesNotMatch(article, /photoswipe|svg-pan-zoom|javascript:;/);
  assert.match(article, /Sample\+%26\+Test|Sample%20%26%20Test/);
  const rss = read("index.xml");
  assert.match(rss, /Bilibili: BV1Ge411V7E2/);
  assert.match(rss, /https:\/\/www\.bilibili\.com\/video\/av498363026\?p=2/);
  assert.match(rss, /https:\/\/music\.163\.com\/#\/playlist\?id=2265921590/);
  assert.match(rss, /https:\/\/music\.163\.com\/#\/album\?id=987654/);
  assert.match(rss, /https:\/\/music\.apple\.com\/jp\/song\/123456/);
  assert.match(rss, /Track - Artist/);
  assert.doesNotMatch(rss, /<iframe|<script/);
  const worker = read("reimu-sw.js");
  const urls = worker.match(/\/demo\/[\w/.-]+\.[a-f0-9]{32,}\.(?:js|css)/g);
  assert.equal(urls?.length, 3);
  for (const url of urls) assert.ok(read(url.slice("/demo/".length)).length);
  assert.match(article, /material-color-utilities/);
  assert.match(article, /scheme:\s*"vibrant"/);
  assert.match(article, /contrast:\s*0?\.25/);
  assert.match(article, /@view-transition/);
  assert.match(article, /BY-NC-ND/);
  assert.doesNotMatch(article, /data-pjax|gitalk|aplayer|Valine\.min/);
  assert.doesNotMatch(rss, /<copyright>[^<]*BY-NC-SA/i);
  assert.match(rss, /<copyright>© /);
  build("preview");
  assert.doesNotMatch(read("index.html"), /adsbygoogle|events\.vercount|umami\.example\.org|cloudflareinsights/);
  const exampleCopy = join(cwd, "example-copy");
  cpSync(join(theme, "exampleSite"), exampleCopy, { recursive: true });
  writeFileSync(
    join(exampleCopy, "go.mod"),
    readFileSync(join(exampleCopy, "go.mod"), "utf8").replace("=> ../", `=> "${theme}"`),
  );
  execFileSync("hugo", ["--minify", "--panicOnWarning", "--printI18nWarnings", "--destination", join(cwd, "example-out")], {
    cwd: exampleCopy,
    stdio: "inherit",
    env: { ...process.env, HUGO_DEPLOY_ENV: "production" },
  });
  const readEx = (p) => readFileSync(join(cwd, "example-out", p), "utf8");
  for (const prefix of ["", "zh-cn/"]) {
    const homeHtml = readEx(`${prefix}index.html`);
    assert.match(homeHtml, /id="?i18n-nav"?/);
    assert.match(homeHtml, /subtitle_typing/);
    assert.ok(readEx(`${prefix}page/2/index.html`).length > 0);
    assert.ok(readEx(`${prefix}page/3/index.html`).length > 0);
    const searchRecords = JSON.parse(readEx(`${prefix}algolia.json`));
    assert.equal(searchRecords.length, 5);
    const friendHtml = readEx(`${prefix}friend/index.html`);
    assert.match(friendHtml, /friend-item-wrap/);
    assert.match(friendHtml, /friend-wrap compact/);
    assert.match(friendHtml, /friend-wrap detailed/);
    assert.match(friendHtml, /KeyStack Theme/);
    const startHtml = readEx(`${prefix}posts/getting-started/index.html`);
    assert.match(startHtml, /id="?heatmap"?/);
    assert.match(startHtml, /class="?roll"?/);
    assert.match(startHtml, /post-link-card/);
    const layoutHtml = readEx(`${prefix}posts/layout-and-interactive-shortcodes/index.html`);
    for (const kind of ["note", "tip", "important", "warning", "caution"]) {
      assert.match(layoutHtml, new RegExp(`alert-blockquote ${kind}`));
    }
    assert.match(layoutHtml, /class="details custom-block"/);
    assert.match(layoutHtml, /class="?tabs"?/);
    assert.match(layoutHtml, /class="?spoiler"?/);
    assert.match(layoutHtml, /class="reimu-grid/);
    assert.match(layoutHtml, /class="?gallery-wall"?/);
    const mediaHtml = readEx(`${prefix}posts/media-shortcodes/index.html`);
    for (const cls of ["gamescore-card", "douban-card", "bgm-card", "steam-card", "tmdb-card", "reimu-music-card"]) {
      assert.match(mediaHtml, new RegExp(cls));
    }
    assert.match(mediaHtml, /player\.bilibili\.com/);
    assert.match(mediaHtml, /music\.163\.com/);
    const codeHtml = readEx(`${prefix}posts/code-mermaid-and-math/index.html`);
    assert.match(codeHtml, /class="?chroma"?/);
    assert.match(codeHtml, /mermaid@13\.0\.0/);
    assert.match(codeHtml, /katex/);
    const archivePostHtml = readEx(`${prefix}posts/archives-and-page-options/index.html`);
    assert.match(archivePostHtml, /id="?outdate-blockquote"?/);
    assert.doesNotMatch(archivePostHtml, /article-copyright/);
    const archivesHtml = readEx(`${prefix}archives/index.html`);
    assert.match(archivesHtml, /2024/);
    assert.match(archivesHtml, /2025/);
    assert.match(archivesHtml, /2026/);
    const exRss = readEx(`${prefix}index.xml`);
    assert.doesNotMatch(exRss, /<script|<iframe|<link[^>]+rel=["']?preload/);
    assert.match(exRss, /gallery-dawn\.svg/);
    assert.match(exRss, /<copyright>[^<]*BY-NC-SA/);
  }
  if (process.env.BROWSER_TEST === "1") {
    execFileSync("uv", ["run", "--no-project", "--python", "3.13", "--with", "playwright", "python",
      join(theme, "tests/browser.py"), join(cwd, "public"), join(cwd, "example-out")], { stdio: "inherit" });
  }
  const rssOnlyDir = join(cwd, "rss-only");
  mkdirSync(join(rssOnlyDir, "content/posts"), { recursive: true });
  writeFileSync(join(rssOnlyDir, "go.mod"), readFileSync(join(cwd, "go.mod"), "utf8"));
  writeFileSync(join(rssOnlyDir, "hugo.toml"), config + '[outputs]\nhome = ["RSS"]\nsection = []\ntaxonomy = []\nterm = []\npage = []\n[params.rss]\nshowFullContent = true\n');
  writeFileSync(join(rssOnlyDir, "content/posts/media.md"), [
    "---",
    "title: RSS Only Media",
    "---",
    "{{< music 6784582944 jp >}}",
    '{{< music id="555666" >}}',
    '{{< douban "https://book.douban.com/subject/1007305/" >}}',
    '{{< douban "https://music.douban.com/subject/2008406/" >}}',
  ].join("\n"));
  execFileSync("hugo", ["--minify", "--panicOnWarning", "--destination", join(cwd, "rss-only-out")], {
    cwd: rssOnlyDir,
    stdio: "inherit",
    env: { ...process.env, HUGO_DEPLOY_ENV: "production" },
  });
  const rssOnly = readFileSync(join(cwd, "rss-only-out/index.xml"), "utf8");
  assert.match(rssOnly, /https:\/\/music\.apple\.com\/jp\/song\/6784582944/);
  assert.match(rssOnly, /https:\/\/music\.apple\.com\/song\/555666/);
  assert.match(rssOnly, /https:\/\/book\.douban\.com\/subject\/1007305\//);
  assert.match(rssOnly, /https:\/\/music\.douban\.com\/subject\/2008406\//);
  assert.doesNotMatch(rssOnly, /movie\.douban\.com/);

  // TOC auto-hide threshold & front matter precedence regression tests
  const tocDir = join(cwd, "toc-test");
  mkdirSync(join(tocDir, "content/posts"), { recursive: true });
  writeFileSync(join(tocDir, "go.mod"), readFileSync(join(cwd, "go.mod"), "utf8"));
  const writeTocPost = (name, frontMatter, body) =>
    writeFileSync(join(tocDir, "content/posts", name), `---\n${frontMatter}\n---\n${body}\n`);
  const longBody = "## Heading\n\n" + Array(420).fill("word").join(" ");
  const shortBody = "## Heading\n\nShort note with a heading.";
  writeTocPost("short-default.md", "title: Short Default", shortBody);
  writeTocPost("short-force-on.md", "title: Short Force On\ntoc: true", shortBody);
  writeTocPost("long-default.md", "title: Long Default", longBody);
  writeTocPost("long-force-off.md", "title: Long Force Off\ntoc: false", longBody);
  const buildToc = (extraToml) => {
    writeFileSync(join(tocDir, "hugo.toml"), config + extraToml);
    execFileSync("hugo", ["--minify", "--panicOnWarning", "--destination", join(cwd, "toc-out")], {
      cwd: tocDir,
      stdio: "inherit",
      env: { ...process.env, HUGO_DEPLOY_ENV: "production" },
    });
  };
  const readToc = (name) => readFileSync(join(cwd, "toc-out/posts", name, "index.html"), "utf8");

  // Default theme config: enable = true, min_word_count = 400
  buildToc("");
  assert.doesNotMatch(readToc("short-default"), /id="?TableOfContents"?/);
  assert.match(readToc("short-force-on"), /id="?TableOfContents"?/);
  assert.match(readToc("long-default"), /id="?TableOfContents"?/);
  assert.doesNotMatch(readToc("long-force-off"), /id="?TableOfContents"?/);

  // Explicit min_word_count = 0 disables threshold
  buildToc("[params.toc]\nenable = true\nmin_word_count = 0\n");
  assert.match(readToc("short-default"), /id="?TableOfContents"?/);
  assert.doesNotMatch(readToc("long-force-off"), /id="?TableOfContents"?/);

  // Legacy boolean format: toc = false
  buildToc("[params]\ntoc = false\n");
  assert.doesNotMatch(readToc("long-default"), /id="?TableOfContents"?/);
  assert.match(readToc("short-force-on"), /id="?TableOfContents"?/);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
