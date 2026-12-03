// noodle-web: Noodle's front door at noodle.tuttii.app (noodle/WEB.md, option B, agreed 3 Dec 2026).
// Noodle's privacy policy, terms and support pages come from static assets built by build.sh (owner, 3 Dec: no web app for now; the
// bare address redirects to tuttii.app/noodle);
// everything the takes service answers (the API, song and invite links, the iPhone app-link file) goes to the takes Worker through
// the TAKES service binding, so the takes service keeps deploying on its own, by hand.
const TAKES_PATHS = /^\/(v1|s|i|\.well-known)(\/|$)/;

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (TAKES_PATHS.test(path)) return env.TAKES.fetch(req);
    if (path === '/' || path === '/index.html') return Response.redirect('https://tuttii.app/noodle', 302); /* Noodle's page (Webflow) */
    return env.ASSETS.fetch(req);
  },
};
