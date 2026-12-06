# AGENTS.md

Static SaaS landing page. The HTML pages are GENERATED from `content.js` by `scripts/build.js`: edit those, run `npm run build`, then `npm test`. No dependencies and no framework; keep it that way unless the owner asks. The CSP forbids inline scripts, handlers and style attributes, so do not add them.

<!-- logicpacks:start -->
## LogicPacks: how to run and change this repo
Run on mocks (no keys, no account): `./dev.sh`. There are no paid APIs and no keys in this template.
Or: `uvx logicpacks@latest add github.com/Tech-Realm/starter-saas-landing --clone`, then `./lp-mock.sh &` and `./lp-run.sh ./dev.sh`.
- Pack: `.logicpacks/pack.yaml`. Rules: `.logicpacks/rules.yaml`.
- Keys (names only): none.
- Keys rule: never paste or print key values, never commit `.env`. Add a real key with `logicpacks key add NAME`.
- Super Skill `make-it-look-great`: `.logicpacks/skills/make-it-look-great/SKILL.md` (read it before any UI change).
- Before you finish: serve it with `./dev.sh`, check 390 px and 1440 px wide, and `npm test` must pass.
<!-- logicpacks:end -->
