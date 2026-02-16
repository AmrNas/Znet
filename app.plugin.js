/**
 * Expo Config Plugin - Network Security Config for HTTP Support
 * إضافة Network Security Config لدعم HTTP في Android
 * 
 * Note: usesCleartextTraffic: true in app.json should be sufficient,
 * but this plugin ensures networkSecurityConfig is properly set
 */
const { withAndroidManifest, AndroidConfig } = require('@expo/config-plugins');

module.exports = function withNetworkSecurityConfig(config) {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(androidManifest);

    // Ensure usesCleartextTraffic is set in manifest
    if (!mainApplication.$) {
      mainApplication.$ = {};
    }
    
    // Add networkSecurityConfig attribute to application tag
    // This allows HTTP connections to specific domains
    if (!mainApplication.$['android:networkSecurityConfig']) {
      mainApplication.$['android:networkSecurityConfig'] = '@xml/network_security_config';
    }
    
    return config;
  });
};
