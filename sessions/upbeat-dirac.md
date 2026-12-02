# claude/upbeat-dirac-abetcf (the architecture review session)
Updated: 2026-12-02 · Last merge: [#52](https://github.com/troyskinner3/arcade/pull/52) (the reformat)

## Owns
`noodle/ARCHITECTURE_REVIEW.md` (the review, owner's answers, the capacity plan) and the formatting setup (`.prettierrc.json`,
`.git-blame-ignore-revs`, the "Code layout" rule in CLAUDE.md). Nothing in `noodle/js/`, `noodle-ios/` or `noodle-api/` unless the owner asks.

## Working on
Nothing in progress. The fixes from the review belong to the app and takes-service sessions (ROADMAP section 7).

## Done recently
- [#52](https://github.com/troyskinner3/arcade/pull/52): Prettier reformat, layout only (syntax trees identical; eval ALL PASS, 102 scripts).
- [#50](https://github.com/troyskinner3/arcade/pull/50), [#51](https://github.com/troyskinner3/arcade/pull/51): the architecture,
  security, iPhone and 1,000-user capacity review; launch blockers and the paid-plan item on ROADMAP section 7.

## Waiting on
Nothing.

## For other sessions
- Everyone: keep the Prettier layout (`npx prettier@3.3.3 --write <file>` on files you change); leave `noodle/index.html` unformatted.
  A layout-only commit you make later can go in `.git-blame-ignore-revs` (tell me here and I'll add it, or add it with the owner's OK).

## Owner to-dos
1. Pick the link domain (probably `Tuttii.app` or a variant) and add it to the Cloudflare account.
2. Before marketing: Cloudflare Workers Paid, with a spending limit and a budget alert of about $50 a month (ROADMAP section 7).

## Questions for the owner
None right now.
