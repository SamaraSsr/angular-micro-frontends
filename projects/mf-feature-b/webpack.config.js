const {
  withModuleFederationPlugin,
  shareAll,
} = require("@angular-architects/module-federation/webpack");

module.exports = withModuleFederationPlugin({
  name: "mfFeatureB",
  filename: "remoteEntry.js",
  exposes: {
    "./Module":
      "./projects/mf-feature-b/src/app/remote-entry/entry.module.ts",
  },
  shared: {
    ...shareAll({
      singleton: true,
      strictVersion: true,
      requiredVersion: "auto",
    }),
  },
});
