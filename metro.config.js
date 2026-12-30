// The app and React Three Fiber would otherwise load two separate copies of three.js.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);
const three = path.join(__dirname, 'node_modules/three/build/three.cjs');
config.resolver.resolveRequest = (context, name, platform) =>
  name === 'three' ? { type: 'sourceFile', filePath: three } : context.resolveRequest(context, name, platform);

module.exports = config;
