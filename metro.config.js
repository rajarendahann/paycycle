const { getDefaultConfig } = require('expo/metro-config')
const { withUniwindConfig } = require('uniwind/metro') // make sure this import exists
const path = require('path')

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname)

// Apply uniwind modifications before exporting
const uniwindConfig = withUniwindConfig(config, {
  // relative path to your global.css file
  cssEntryFile: './src/global.css',
  // optional: path to typings
  dtsFile: './src/uniwind-types.d.ts',
})

// Cache transforms per project; the machine-wide Metro cache can serve stale transforms from other projects.
uniwindConfig.cacheStores = ({ FileStore }) => [
  new FileStore({ root: path.join(__dirname, 'node_modules', '.cache', 'metro') }),
]

// Node polyfills for Privy SDK (jose & friends) — react-native-quick-crypto via polyfill.js
uniwindConfig.resolver.extraNodeModules = {
  ...uniwindConfig.resolver.extraNodeModules,
  crypto: require.resolve('react-native-quick-crypto'),
  'crypto-browserify': require.resolve('react-native-quick-crypto'),
  zlib: require.resolve('browserify-zlib'),
  stream: require.resolve('readable-stream'),
  events: require.resolve('events'),
  util: require.resolve('util'),
  url: require.resolve('url'),
  http: require.resolve('http-browserify'),
  https: require.resolve('https-browserify'),
  assert: require.resolve('assert'),
  buffer: require.resolve('buffer'),
  os: require.resolve('os-browserify'),
  path: require.resolve('path-browserify'),
}

module.exports = uniwindConfig
