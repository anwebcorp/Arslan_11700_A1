const { withAndroidManifest } = require("expo/config-plugins");

module.exports = function withAndroidCleartext(config) {
  return withAndroidManifest(config, (nextConfig) => {
    const application = nextConfig.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error("Android manifest has no application element.");
    }

    application.$ = application.$ || {};
    application.$["android:usesCleartextTraffic"] = String(config.android?.usesCleartextTraffic === true);
    return nextConfig;
  });
};
