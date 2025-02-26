module.exports = {
  presets: ["module:@react-native/babel-preset"],
  env: {
    production: {
      plugins: ["react-native-paper/babel"],
    },
  },
  plugins: [
    "react-native-reanimated/plugin",

    [
      "module-resolver",
      {
        root: ["."],
        extensions: [
          ".ios.js",
          ".ios.jsx",
          ".js",
          ".jsx",
          ".json",
          ".ts",
          ".tsx",
          ".android.js",
          ".android.jsx",
        ],
        alias: {
          "@components": "./src/components",
          "@constants": "./src/constants",
          "@services": "./src/service",
          "@api*": "./src/api",
          "@helpers": "./src/helpers",
          "@utils": "./src/util",
          "@store": "./src/store",
          "@config": "./src/config",
          "@screens": "./src/screens",
        },
      },
    ],
  ],
};
