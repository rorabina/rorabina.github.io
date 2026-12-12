/**
 * Rorabina Build Script for Service Worker & Manifest Generation (Node.js)
 */
const fs = require("fs");
const path = require("path");

// Provide browser-like globals before loading generate-sw.js in Node.js
if (typeof globalThis.window === "undefined") {
  globalThis.window = globalThis;
}
if (typeof globalThis.self === "undefined") {
  globalThis.self = globalThis;
}

const generateSwPath = path.resolve(__dirname, "generate-sw.js");
require(generateSwPath);

const swGenerator =
  globalThis.window?.rorabinaSwGenerator ||
  globalThis.rorabinaSwGenerator ||
  null;

if (!swGenerator || typeof swGenerator.buildServiceWorkerSource !== "function") {
  throw new Error(
    "build-sw.js could not find rorabinaSwGenerator.buildServiceWorkerSource after loading generate-sw.js."
  );
}

function collectPrecacheUrls(rootDir) {
  const urls = [];
  const skipDirs = new Set([".git", ".github", "node_modules"]);
  const skipFiles = new Set(["sw.js", "build-sw.js", "generate-sw.js", "precache-manifest.json"]);

  function walk(currentDir, relPrefix) {
    let entries = [];
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch (_) {
      return;
    }

    for (const entry of entries) {
      if (skipDirs.has(entry.name)) continue;
      const fullPath = path.join(currentDir, entry.name);
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (entry.isFile()) {
        if (skipFiles.has(entry.name)) continue;
        urls.push("/" + relPath.replace(/\\/g, "/"));
      }
    }
  }

  walk(rootDir, "");
  return urls.sort();
}

function runBuild() {
  const rootDir = __dirname;
  const precacheUrls = collectPrecacheUrls(rootDir);

  const swSource = swGenerator.buildServiceWorkerSource({
    cachePrefix: "rorabina-offline-v1",
    appCacheName: "rorabina-web-utilities-app",
    precacheUrls
  });

  if (typeof swSource !== "string" || !swSource.trim()) {
    throw new Error("buildServiceWorkerSource returned empty output.");
  }

  const outSwPath = path.join(rootDir, "sw.js");
  fs.writeFileSync(outSwPath, swSource, "utf8");
  console.log(`Generated sw.js with ${precacheUrls.length} precache URLs.`);
}

runBuild();
