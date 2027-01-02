// Per-site configuration for capture.mjs.
// Run: node marketing-capture/capture.mjs

export default {
  title: 'ScriptMerge',

  base: 'http://127.0.0.1:8015',

  server: 'npm run dev -- --host 127.0.0.1 --port 8015 --strictPort',
  serverCwd: '..',

  defaultSets: ['guest'],

  // Skip the first-run welcome tour so screenshots show the workbench.
  initLocalStorage: { 'sm-onboarding-v1': 'done' },

  personas: {
    guest: {
      routes: ['/'],
      videoRoutes: ['/'],
    },
  },
};
