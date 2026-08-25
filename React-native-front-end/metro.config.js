const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

// @copilotkit/shared's optional telemetry pulls in @segment/analytics-node,
// which drags in jose's Node build (`require("node:buffer")`) — not
// bundleable for React Native, and not functionality this app needs.
// Metro has no built-in `resolver.alias` (that's a webpack thing) — the real
// mechanism is a custom resolveRequest that redirects this one module name
// and falls through to the default resolver for everything else.
const segmentStubPath = path.resolve(projectRoot, "metro/stubs/segment-analytics-node.js");
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "@segment/analytics-node") {
    return { type: "sourceFile", filePath: segmentStubPath };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
