// noodle-web: Noodle's front door at noodle.tuttii.app (noodle/WEB.md, option B, agreed 3 Dec 2026).
// The app's own files (the web app, its privacy policy, terms and support pages) come from static assets built by build.sh;
// everything the takes service answers (the API, song and invite links, the iPhone app-link file) goes to the takes Worker through
// the TAKES service binding, so the takes service keeps deploying on its own, by hand.
const TAKES_PATHS = /^\/(v1|s|i|\.well-known)(\/|$)/;

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (TAKES_PATHS.test(path)) return env.TAKES.fetch(req);
    return env.ASSETS.fetch(req);
  },
};
