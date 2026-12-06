# AGENTS.md

Static SaaS landing page. The HTML pages are GENERATED from `content.js` by `scripts/build.js`: edit those, run `npm run build`, then `npm test`. No dependencies and no framework; keep it that way unless the owner asks. The CSP forbids inline scripts, handlers and style attributes, so do not add them.

## Deploy, change, open a PR

### Deploy (one command)
`./deploy.sh` publishes this static site to Cloudflare Pages in the person's own account and prints the live link.
It needs Node and a Cloudflare login (`npx wrangler login`, or the two Cloudflare settings named at the top of `deploy.sh`).
Any static host also works: the files it copies into `dist/` are the whole site. No keys, no backend.

### Make a change and open a pull request
1. `git checkout -b <short-name>` (never commit to `main` directly).
2. Read the Super Skill before any UI change, make the smallest change that does the job, then run `npm test` until it exits 0.
3. `git add -A && git commit -m "<what changed and why>"`, then `git push -u origin <short-name>`.
4. `gh pr create --fill` (the person's own GitHub login). Put the live link from the deploy step in the PR text.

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
