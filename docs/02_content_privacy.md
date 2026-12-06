# Content, privacy and ethics

## Content inventory (kk, ru, en)
All text was supplied or confirmed by the student on 5 December 2026. The Kazakh and English versions are AI-drafted translations of the student's Russian text; the student must review them (status below).

| ID | Item | kk | ru | en | Source | Owner | Review status |
|----|------|----|----|----|--------|-------|---------------|
| C-01 | Name and role line, short bio | yes | yes | yes | Student's own text | Student | RU original; KK/EN drafted by AI, to be reviewed by student |
| C-02 | Education: KBTU, major, year | yes | yes | yes | Student | Student | same |
| C-03 | Previous school name | yes | yes | yes | Student (spelling to be confirmed) | Student | same |
| C-04 | Completed (19, official names from the student's study record) and current subjects, short descriptions | yes | yes | yes | Subject names by student (screenshots of her study record, 6 December 2026); one-line descriptions drafted by AI | Student | descriptions to be checked by student; grades, GPA and credits are not published |
| C-05 | Hobbies, achievements, activities | yes | yes | yes | Student | Student | same |
| C-06 | Projects (5) with links | yes | yes | yes | Public GitHub READMEs and descriptions of the student | Student | links tested |
| C-07 | Plans | yes | yes | yes | Student | Student | same |
| C-08 | Contact and privacy statement | yes | yes | yes | Student / AI draft | Student | same |
| C-09 | Navigation labels, buttons, skip link, page title, meta description, 404 page | yes | yes | yes | AI draft | Student | same |
| C-10 | Photographs | no | no | no | none used | - | - |
| C-11 | Icons, ornament | - | - | - | Inline SVG and CSS written for this site | Student (generated with AI) | no external assets |
| C-12 | Certificates, diplomas | no | no | no | none published | - | - |
| C-13 | Fonts | - | - | - | System fonts, no downloads | - | - |

No external photograph, icon, certificate or font is used, so no third-party content needs licensing. Development-only tools are listed in `LICENSES.md`.

## Public / private / omitted
| Detail | Class | Note |
|--------|-------|------|
| Name | public | shown as Nurlanzhan Bagdar |
| University, major, year of study | public | |
| Previous school name | public | chosen by the student; city and years omitted |
| Subjects, hobbies, olympiad participation, music school | public | no places or results claimed |
| Public GitHub repositories | public | only repositories without personal data |
| University email | public | student's decision; shown through JavaScript to avoid plain-text scraping |
| Student ID | private | appears only in the course-required `submission.json` and report, not on the website |
| Phone, home address, grades, documents, private photos | private / omitted | never published |
| City, birth date, school years | omitted | |
| Names of other people | omitted | the manual tester is named only with consent (see `04_testing.md`) |

## Permissions
No photograph or information about another person is published on the website. The manual tester (Bekezhan) is mentioned in the repository only by first name; the student confirmed that he agreed.

## Risk assessment: oversharing, copyright, false claims, bias, account security
| Risk | Assessment | Mitigation |
|------|------------|------------|
| Oversharing | Medium: the email and school name are public | Student chose them; no phone, address, grades, ID on the site; privacy statement |
| Copyright | Low | No third-party images, fonts or code are shipped |
| False claims | Medium: AI may embellish | Only supplied facts; olympiads described as participation; projects described from their READMEs; the student confirms she made all listed projects herself, using an AI assistant only as a helper (the AI workflow for this website is documented in `ai/` and `LICENSES.md`); `known_limitations` lists what is unverified |
| Bias in generated text | Medium: AI translation to Kazakh may use unnatural or gendered forms | Neutral Kazakh forms; AI review of Kazakh; the student must review every language |
| Account security | Medium | GitHub and InfinityFree use unique passwords and 2-step verification where available; no credentials, tokens or logins in the repository or history; secret scan before release |

## Contact method
Email `b_nurlanzhan@kbtu.kz` (assembled by JavaScript, not written as plain text in the HTML) and the GitHub profile `https://github.com/Bagdar-Nurlanzhan`. No contact form, no phone number.
