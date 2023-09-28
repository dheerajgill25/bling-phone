module.exports = {
  assets: ["./assets/fonts"],
  dependencies: {
    "react-native-vector-icons": {
      platforms: {
        ios: null,
      },
    },
  },
  project: {
    ios: {
      sourceDir: "./ios",
    },
    android: {}, // grouped into "project"
  },
};
