const fs = require('fs');
const path = require('path');
const workboxBuild = require('workbox-build');

const APP_ORIGIN = 'https://rorabina.github.io';
const SETTINGS_DIR = 'settings';

function collectLocalFiles(baseDir, urlPrefix) {
  const results = [];
  if (!fs.existsSync(baseDir) || !fs.statSync(baseDir).isDirectory()) {
    return results;
  }

  function walk(currentDir) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const lower = entry.name.toLowerCase();
        if (lower === 'readme.md') continue;
        const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
        const cleanPrefix = urlPrefix.replace(/^\/+|\/+$/g, '');
        const webPath = `/${cleanPrefix}/${rel}`;
        results.push({ path: webPath, size: fs.statSync(fullPath).size });
      }
    }
  }

  walk(baseDir);
  return results;
}

module.exports = async function generateServiceWorker() {
  const rootDir = process.cwd();
  const cleanSettingsDir = SETTINGS_DIR.replace(/^\/+|\/+$/g, '');
  const settingsGlob = `${cleanSettingsDir}/**/*.js`;

  const commonIgnores = [
    'node_modules/**/*',
    'app/**/*',
    'layout-protections.js',
    'inject-dynamics.js',
    'inject-sw.js',
    'generate-sw.js',
    'build-sw.js',
    'sw.js',
    'workbox-*.js',
    'precache-manifest.json',
    'releases/**/*',
    '.github/**/*'
  ];

  // Full manifest scan for bundle size & manifest metadata (not auto-precached on SW install)
  const manifestGlobConfig = {
    globDirectory: rootDir,
    globPatterns: [
      '**/*.html',
      '*-setting.js',
      settingsGlob,
      'assets/**/*.css',
      'assets/**/*.js',
      'assets/**/*.{png,jpg,jpeg,svg,gif,woff,woff2,ttf,eot}',
      'manifest.json'
    ],
    globIgnores: commonIgnores,
    maximumFileSizeToCacheInBytes: 25 * 1024 * 1024
  };

  // Minimal shell precache on SW install so the ~18.4 MB bundle is not auto-downloaded on launch
  const shellPrecacheConfig = {
    globDirectory: rootDir,
    globPatterns: ['index.html', 'manifest.json'],
    globIgnores: commonIgnores,
    maximumFileSizeToCacheInBytes: 25 * 1024 * 1024
  };

  const { manifestEntries } = await workboxBuild.getManifest(manifestGlobConfig);

  await workboxBuild.generateSW({
    ...shellPrecacheConfig,
    swDest: path.join(rootDir, 'sw.js'),
    inlineWorkboxRuntime: true,
    ignoreURLParametersMatching: [/./],
    clientsClaim: true,
    skipWaiting: false,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        urlPattern: ({ url }) => url.origin === APP_ORIGIN && url.pathname.startsWith('/app/'),
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'rorabina-web-utilities-app',
          expiration: { maxEntries: 150, maxAgeSeconds: 30 * 24 * 60 * 60 },
          cacheableResponse: { statuses: [0, 200] }
        }
      },
      {
        urlPattern: ({ request }) => request.mode === 'navigate',
        handler: 'NetworkFirst',
        options: {
          cacheName: 'rorabina-html-pages',
          networkTimeoutSeconds: 4,
          expiration: { maxEntries: 50 },
          cacheableResponse: { statuses: [0, 200] }
        }
      },
      {
        urlPattern: ({ request, url }) =>
          request.destination === 'style' ||
          request.destination === 'script' ||
          request.destination === 'image' ||
          request.destination === 'font' ||
          url.pathname.includes('/assets/') ||
          url.pathname.startsWith(`/${cleanSettingsDir}/`),
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'rorabina-assets',
          expiration: { maxEntries: 300, maxAgeSeconds: 60 * 24 * 60 * 60 },
          cacheableResponse: { statuses: [0, 200] }
        }
      }
    ]
  });

  const files = {};
  for (const entry of manifestEntries || []) {
    const normalizedUrl = entry.url.startsWith('/') ? entry.url : '/' + entry.url;
    let entrySize = Number(entry.size) || 0;
    if (!entrySize) {
      try {
        const relPath = decodeURIComponent(entry.url.replace(/^\/+/, ''));
        const localFilePath = path.join(rootDir, relPath);
        if (fs.existsSync(localFilePath) && fs.statSync(localFilePath).isFile()) {
          entrySize = fs.statSync(localFilePath).size;
        }
      } catch (_) {}
    }
    files[normalizedUrl] = Math.max(Number(files[normalizedUrl]) || 0, entrySize);
  }

  const localAppFiles = collectLocalFiles(path.join(rootDir, 'app'), '/app');
  for (const appFile of localAppFiles) {
    files[appFile.path] = Math.max(Number(files[appFile.path]) || 0, Number(appFile.size) || 0);
  }

  const finalTotalBytes = Object.values(files).reduce((sum, bytes) => sum + (Number(bytes) || 0), 0);
  const totalCount = Object.keys(files).length;
  const manifestPayload = { totalBytes: finalTotalBytes, count: totalCount, files };

  fs.writeFileSync(
    path.join(rootDir, 'precache-manifest.json'),
    JSON.stringify(manifestPayload, null, 2),
    'utf8'
  );

  const swRegisterPath = path.join(rootDir, 'sw-register.js');
  if (fs.existsSync(swRegisterPath)) {
    const existing = fs
      .readFileSync(swRegisterPath, 'utf8')
      .replace(/^window\.__PWA_BUNDLE_BYTES__\s*=\s*\d+\s*;?\s*\r?\n?/gm, '');
    fs.writeFileSync(
      swRegisterPath,
      `window.__PWA_BUNDLE_BYTES__ = ${finalTotalBytes};\n` + existing,
      'utf8'
    );
  }

  console.log(
    `Successfully generated sw.js: ${totalCount} files (${finalTotalBytes} bytes) including ${localAppFiles.length} local /app/ files.`
  );
};