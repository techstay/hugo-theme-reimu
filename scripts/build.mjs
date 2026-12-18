import { execFileSync } from "node:child_process";
import { syncAlgolia } from "./sync-algolia.mjs";

const { VERCEL_ENV, HUGO_DEPLOY_ENV, CONTEXT } = process.env;
const environment = VERCEL_ENV || (CONTEXT && CONTEXT !== "production" ? "preview" : HUGO_DEPLOY_ENV);
execFileSync("hugo", ["--gc", "--minify"], {
  stdio: "inherit",
  env: { ...process.env, HUGO_DEPLOY_ENV: environment || "production" },
});
await syncAlgolia({ publicDir: process.env.HUGO_PUBLISHDIR || undefined });
