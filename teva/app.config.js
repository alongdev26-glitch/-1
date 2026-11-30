// Extends app.json. EXPO_BASE_URL serves the web build from a sub-path,
// e.g. EXPO_BASE_URL=/-1/teva for GitHub Pages (see .github/workflows/pages.yml at the repo root).
module.exports = ({ config }) => {
  const baseUrl = process.env.EXPO_BASE_URL;
  if (!baseUrl) return config;
  return { ...config, experiments: { ...config.experiments, baseUrl } };
};
