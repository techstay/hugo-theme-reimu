import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

const files = [new URL("../data/vendor.yml", import.meta.url)];
const pattern = /cdn_jsdelivr_npm\|((?:@[^/]+\/)?[\w.-]+)@([\d.]+)(\S+)(?:\s+integrity: sha384-([\w+/=]+))?/g;

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(url + " returned " + response.status);
  return response;
}

async function digest(url) {
  const data = await (await get(url)).arrayBuffer();
  return createHash("sha384").update(new Uint8Array(data)).digest("base64");
}

const packages = new Map();
for (const file of files) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(pattern)) {
    const [, name, version, path, expected] = match;
    if (packages.has(name) && packages.get(name) !== version) {
      throw new Error("Conflicting versions of " + name);
    }
    packages.set(name, version);
    const url = "https://cdn.jsdelivr.net/npm/" + name + "@" + version + path;
    if ((await digest(url)) !== expected) throw new Error("Missing or incorrect integrity: " + url);
  }
}
// GitHub-hosted loaders are outside npm. Require a full commit and verify SRI.
const vendors = readFileSync(files[0], "utf8");
const live = vendors.match(/base: fastly_jsdelivr_gh\|(\S+@[\da-f]{40}\/)\s+js: fastly_jsdelivr_gh\|(\S+)\s+integrity: sha384-(\S+)/);
if (!live || !live[2].startsWith(live[1]) ||
    await digest("https://fastly.jsdelivr.net/gh/" + live[2]) !== live[3]) {
  throw new Error("Missing or invalid Live2D pin or integrity");
}
if (!packages.size) throw new Error("No CDN packages found");
const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
for (const [name, version] of Object.entries(manifest.devDependencies)) {
  packages.set(name, version.replace(/^[~^]/, ""));
}

// Configured emoji packs and other CDN resources can live outside the vendor list.
function scanConfig(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && ["config", "_default", "production", "development", "exampleSite"].includes(entry.name)) {
      scanConfig(path);
    } else if (entry.isFile() && /\.(ya?ml|toml)$/.test(entry.name)) {
      const text = readFileSync(path, "utf8").replace(/^\s*#.*$/gm, "");
      for (const [, name, version] of text.matchAll(/(?:jsdelivr\.net\/npm\/|unpkg\.com\/|cdn_jsdelivr_npm\|)((?:@[\w.-]+\/)?[\w.-]+)@(\d+\.\d+\.\d+)/g)) {
        if (packages.has(name) && packages.get(name) !== version) {
          throw new Error("Conflicting versions of " + name + " in " + path);
        }
        packages.set(name, version);
      }
    }
  }
}
scanConfig(fileURLToPath(new URL("../", import.meta.url)));
const site = process.argv.indexOf("--site");
if (site !== -1) scanConfig(process.argv[site + 1]);

const native = new Map([
  ["promise-polyfill", "Promise"], ["es6-promise", "Promise"],
  ["element-closest", "Element.closest"], ["smoothscroll", "scroll-behavior"],
  ["theme-shokax-pjax", "cross-document view transitions"],
  ["quicklink", "speculation rules"], ["whatwg-fetch", "fetch"],
  ["intersection-observer", "IntersectionObserver"],
  ["pangu", "CSS text-autospace"], ["typed.js", "native subtitle_typing.ts"],
  ["pace-js", "native view transitions"],
]);
const queue = [...packages.keys()];
const metadata = new Map();
const dependencies = [];
async function inspect() {
  while (queue.length) {
    const name = queue.shift();
    const direct = packages.has(name);
    const endpoint = "https://registry.npmjs.org/" + name.replace("/", "%2F");
    const data = await (await get(endpoint + (direct ? "" : "/latest"))).json();
    const latest = direct ? data["dist-tags"].latest : data.version;
    metadata.set(name, latest);
    if (native.has(name)) console.warn(name + " — review native " + native.get(name));
    if (!direct) {
      if (data.deprecated) console.warn(name + " latest deprecated: " + data.deprecated);
      continue;
    }
    const version = packages.get(name);
    const manifest = data.versions[version];
    if (!manifest || manifest.deprecated || latest !== version) {
      console.error(name + "@" + version + ": " + (manifest?.deprecated || "latest " + latest));
      process.exitCode = 1;
    }
    const published = data.time?.[latest];
    if (Date.now() - Date.parse(published) > 730 * 86400000) {
      console.warn(name + " last stable publication: " + published.slice(0, 10));
    }
    for (const [child, range] of Object.entries(manifest?.dependencies || {})) {
      dependencies.push({ name, child, range });
    }
  }
}
const run = () => Promise.all(Array.from({ length: 5 }, inspect));
await run();
queue.push(...new Set(dependencies.map(d => d.child).filter(name => !metadata.has(name))));
await run();
// Only flag simple ranges that exclude the current major (minor for 0.x).
for (const { name, child, range } of dependencies) {
  const min = /^[~^]?(\d+)\.(\d+)\.\d+$/.exec(range);
  const [major, minor] = metadata.get(child).split(".").map(Number);
  if (min && (+min[1] < major || (!major && +min[2] < minor))) {
    console.warn(name + " declares " + child + "@" + range + " (latest " + metadata.get(child) + ")");
  }
}
console.log("Checked " + packages.size + " direct packages and " + dependencies.length + " dependency declarations.");
