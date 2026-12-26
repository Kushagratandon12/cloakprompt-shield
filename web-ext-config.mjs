/** @type {import("web-ext").RunOptions & import("web-ext").LintOptions} */
export default {
  sourceDir: "dist",
  artifactsDir: "release",
  build: {
    overwriteDest: true,
  },
  run: {
    firefox: "firefox",
    startUrl: ["https://chatgpt.com"],
  },
};