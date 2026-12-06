# Requirements baseline

Source of truth for IDs: `docs/requirements.csv` (FR, NFR, US, AC; iterations 1 and 2).

## Target audience
- Teachers and course staff who grade the TSIS and want to see the student's profile and engineering evidence.
- University peers and future employers or internship recruiters, reading in Kazakh, Russian or English.
- Visitors on phones as well as desktop computers.

## User goals
- Quickly understand who the student is, where she studies and what she can do.
- Read everything in the language they prefer, and switch without getting lost.
- Reach the student's public projects and a safe contact method.

## Scope
One public personal website (single page with eight sections: intro, education, subjects, activities, projects, plans, contact, privacy) in Kazakh, Russian and English, responsive, accessible, with small animations. Static files only (HTML, CSS, JavaScript), hosted on InfinityFree over HTTPS. Source and evidence in a public GitHub repository.

## Constraints
- Free hosting only (InfinityFree subdomain); nothing may be bought.
- Individual work; the student is responsible for every line and claim.
- Public repository: no passwords, tokens, phone, address, grades or documents.
- Deadline: 6 December 2026, 23:59 (UTC+5). Vibe-coding platform: Claude Code.

## Risks
| Risk | Effect | Response |
|------|--------|----------|
| Oversharing personal data | Privacy harm | Classification in `02_content_privacy.md`; student ID kept off the site |
| Incorrect Kazakh text from AI translation | Misleading or incomplete requirement | AI draft, then review by the student and a second AI review |
| False or inflated claims | Integrity problem | Only facts supplied by the student; no grades, places or employers invented |
| Hosting limits (no custom headers, free plan) | Security headers unavailable | Documented limitation; no inline scripts, no external requests |
| Generated code with unused or risky parts | Maintainability and security | Inspection, agentic review, tests |
| Short time | Unfinished evidence | Backlog ordered by priority, two iterations |

## Exclusions
Authentication and restricted areas (not needed, `has_auth` is false), contact forms, comments, analytics, cookies, private photos, CMS, build tools, extra languages.

## Backlog and iterations
| Item | Priority | Iteration |
|------|----------|-----------|
| FR-01 language switching, FR-02..FR-05 content, FR-07 plans, FR-08 contact and privacy, NFR-01..NFR-05, NFR-07 | high / medium | 1 |
| FR-06 projects, FR-09 URL parameter and remembered language, FR-10 mobile menu, NFR-06 performance, NFR-08 compatibility, accessibility checks (AC-14, AC-15) | medium | 2 |

Iteration 1 (5 December 2026): requirements, privacy review, design, first AI-generated version, content in three languages.
Iteration 2 (5-6 December 2026): corrections after tests and agentic review, projects section, menu, URL parameter, hosting and launch, and on 6 December 2026 a visual update requested by the student (dark theme FR-11, stats strip, bento cards, animated background, larger footer) with no change of content or required markers.

What changed after each teacher supervision checkpoint: see `08_checkpoints.md`. No checkpoint has been recorded yet, so no change is attributed to one.
