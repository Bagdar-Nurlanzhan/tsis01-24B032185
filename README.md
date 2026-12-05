# TSIS #01 personal website

## Student
Nurlanzhan Bagdar, ID 24B032185, group Thu, 14 - 17. Third-year Information Systems student at KBTU.

## Links
- Website: see `submission.json` (`site_url`), published on InfinityFree over HTTPS
- Repository: https://github.com/Bagdar-Nurlanzhan/tsis01-24B032185
- Release: tag `v1.0`
- Vibe-coding platform: Claude Code (Anthropic)

## Scope
A static personal website in Kazakh, Russian and English with eight sections (intro, education, subjects, activities, projects, plans, contact, privacy), a language selector on every page, a mobile menu and small animations. No login, forms, cookies or backend. Requirements are in `docs/01_requirements.md` and `docs/requirements.csv`.

## How to run
```
cd src
python -m http.server 5701      # open http://localhost:5701/
```
Automated checks (need Node.js 24 and Microsoft Edge or Chrome):
```
cd docs/evidence/automated
npm ci
node run-tests.mjs local
```
Deploy: upload the contents of `src/` (including `.htaccess`) to `htdocs` with the InfinityFree File Manager or FTP, then run `node run-tests.mjs deployed https://<subdomain>/`.

## Repository map
| Path | Content |
|------|---------|
| `src/` | The website exactly as uploaded to htdocs (`index.html`, `404.html`, `css/`, `js/`, `favicon.svg`, `.htaccess`) |
| `docs/01_requirements.md` ... `08_checkpoints.md` | The eight task documents |
| `docs/requirements.csv`, `docs/tests.csv` | FR/NFR/US/AC list and executed tests |
| `docs/diagrams/` | Mermaid sources (sitemap, sequence, components) and wireframe SVGs |
| `docs/evidence/` | Initial prompt, first AI output, screenshots, test logs, diagram images, automated test suite |
| `ai/` | The AI exchanges (prompt, complete response, evaluation) |
| `submission/` | The five submission files |

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.

> In submission.json, `group` must be exactly one of: `Tue, 13 - 16`, `Tue, 16 - 19`, `Thu, 14 - 17`.
