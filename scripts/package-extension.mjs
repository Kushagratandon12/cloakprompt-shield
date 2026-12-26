#!/usr/bin/env node
/**
 * Zip `dist/` for Chrome Web Store / Firefox AMO upload.
 * Archive root must contain manifest.json (not a nested dist/ folder).
 */
import { execSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const outDir = path.join(root, "release");
const manifestPath = path.join(distDir, "manifest.json");
const version = process.env.RELEASE_VERSION;
const tag = version ? `v${version}` : new Date().toISOString().slice(0, 10);
const zipName = `cloakprompt-shield-${tag}.zip`;
const zipPath = path.join(outDir, zipName);

await access(manifestPath);
await mkdir(outDir, { recursive: true });
execSync(`zip -r -q "${zipPath}" . -x "*.map"`, { cwd: distDir, stdio: "inherit" });
console.log(`Created ${zipPath}`);