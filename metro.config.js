const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite loads its WebAssembly binary on web, so Metro must treat
// .wasm files as assets instead of trying to parse them as JavaScript.
config.resolver.assetExts.push('wasm');

// expo-sqlite on web uses SharedArrayBuffer, which browsers only enable
// when these two headers are present (local development server).
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    middleware(req, res, next);
  };
};

module.exports = config;
