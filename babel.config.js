module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { web: { unstable_transformImportMeta: true } }]],
    plugins: [
      [
        "module:react-native-dotenv",
        {
          moduleName: "@env",
          path: ".env",
          safe: false,
          allowUndefined: true,
        },
      ],
      'react-native-reanimated/plugin'
    ],
  };
};
