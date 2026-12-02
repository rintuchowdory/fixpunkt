#!/usr/bin/env node
/**
 * Publishes the static client (public/) to Cloudflare Pages as a direct upload.
 *
 * Why a script instead of `wrangler pages deploy`:
 *  - the repository is deployed from CI or a sandbox where only an API token is
 *    available, and
 *  - direct uploads need two details that are easy to get wrong: asset keys are
 *    the sha256 hex digest truncated to 32 characters, and routing config
 *    (_worker.js) has to be sent as its own multipart field, not as a file in the
 *    manifest. Pages ignores _redirects for direct uploads.
 *
 * Required environment:
 *   CLOUDFLARE_API_TOKEN   token with "Cloudflare Pages: Edit"
 *   CLOUDFLARE_ACCOUNT_ID  account id
 * Optional:
 *   PAGES_PROJECT          project name (default: fixpunkt)
 *   PAGES_BRANCH           production branch (default: main)
 *   PAGES_DIR              directory to publish (default: public)
 *   PAGES_WORKER           advanced-mode worker file (default: deploy/cloudflare/pages-worker.js)
 */
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const API = "https://api.cloudflare.com/client/v4";
const token = process.env.CLOUDFLARE_API_TOKEN;
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const project = process.env.PAGES_PROJECT ?? "fixpunkt";
const branch = process.env.PAGES_BRANCH ?? "main";
const dir = process.env.PAGES_DIR ?? "public";
const workerFile = process.env.PAGES_WORKER ?? "deploy/cloudflare/pages-worker.js";

if (!token || !accountId) {
  console.error("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required.");
  process.exit(1);
}

async function api(pathname, { method = "GET", body, headers = {}, raw = false } = {}) {
  const response = await fetch(`${API}${pathname}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...headers },
    body,
  });
  const text = await response.text();
  const payload = text ? JSON.parse(text) : {};
  if (!response.ok || payload.success === false) {
    const detail = JSON.stringify(payload.errors ?? payload).slice(0, 600);
    throw new Error(`${method} ${pathname} -> ${response.status} ${detail}`);
  }
  return raw ? payload : payload.result;
}

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

async function walk(root, prefix = "") {
  const entries = await readdir(path.join(root, prefix), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(root, relative)));
    } else if ((await stat(path.join(root, relative))).size > 0) {
      files.push(relative);
    }
  }
  return files;
}

async function main() {
  // 1. The project has to exist before assets can be addressed.
  try {
    await api(`/accounts/${accountId}/pages/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: project, production_branch: branch }),
    });
    console.log(`created Pages project ${project}`);
  } catch (error) {
    if (!String(error).includes("8000002")) throw error;
  }

  // 2. Collect the files and their content-addressed keys.
  const files = [];
  for (const relative of await walk(dir)) {
    const data = await readFile(path.join(dir, relative));
    const key = createHash("sha256").update(data).digest("hex").slice(0, 32);
    const url = `/${relative.split(path.sep).join("/")}`;
    files.push({ url, key, data, contentType: CONTENT_TYPES[path.extname(relative)] ?? "application/octet-stream" });
  }
  console.log(`hashing ${files.length} files from ${dir}`);

  // 3. Upload only what the asset store is missing.
  const { jwt } = await api(`/accounts/${accountId}/pages/projects/${project}/upload-token`);
  const missing = await api("/pages/assets/check-missing", {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
    body: JSON.stringify({ hashes: files.map(f => f.key) }),
  });
  const missingKeys = new Set(missing ?? []);
  const toUpload = files.filter(f => missingKeys.has(f.key));
  if (toUpload.length > 0) {
    await api("/pages/assets/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
      body: JSON.stringify(
        toUpload.map(f => ({
          key: f.key,
          value: f.data.toString("base64"),
          metadata: { contentType: f.contentType },
          base64: true,
        })),
      ),
    });
  }
  console.log(`uploaded ${toUpload.length} new file(s), ${files.length - toUpload.length} already present`);

  // 4. Deploy: the manifest plus the routing worker as separate form fields.
  const form = new FormData();
  form.append("branch", branch);
  form.append("commit_message", process.env.PAGES_COMMIT_MESSAGE ?? `Static deploy from ${branch}`);
  form.append("manifest", JSON.stringify(Object.fromEntries(files.map(f => [f.url, f.key]))));
  const worker = await readFile(workerFile, "utf8");
  form.append("_worker.js", new Blob([worker], { type: "application/javascript+module" }), "_worker.js");

  const deployment = await api(`/accounts/${accountId}/pages/projects/${project}/deployments`, {
    method: "POST",
    body: form,
  });
  console.log(`deployment queued: ${deployment.url}`);
  console.log(`production alias: https://${project}.pages.dev`);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
