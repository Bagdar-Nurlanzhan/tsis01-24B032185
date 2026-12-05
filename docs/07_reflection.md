# Reflection (400-600 words)

## From first prompt to launch
My first prompt was not "make me a website". Before any code I wrote requirements (10 functional and 8 non-functional requirements, 8 user stories, 15 acceptance criteria), a privacy review and a design with diagrams, and I gave all of that to Claude Code as context. The first version it generated looked good and followed my rules, and I saved it unchanged. But when I opened it in a browser, everything below the first section was invisible until I scrolled, the page had no favicon, and the language buttons had names that did not match their visible text. None of that was in the code review, because the agent could not run the page. So the first lesson was that generated code has to be looked at, not trusted.

From there the work became a loop: test, review, decide, fix. I built an automated browser suite that grew from 24 to 33 checks, asked separate read-only agents to review the code, the translations and the tests, and decided about every finding myself: some accepted, some corrected, some rejected. At launch the same suite passed 33 of 34 checks on the public HTTPS site.

## What I verified
I verified behaviour, not promises: every text on the page equals the dictionary for the chosen language, html lang changes, the choice survives a reload, the mobile menu works with the keyboard, there is no horizontal scrolling at 375 px, accessibility checks find no serious problems, no private pattern (phone, address, ID) is on the page, no cookies are set by the site, and every project link opens a public repository. I also checked the agents. One claimed the sticky header covers headings; I measured it and it did not. One removed the word "like" from a sentence about poems, but my own original message contained that word, so I corrected my Russian text instead of the claim. My own tests failed too, twice, because of mistakes in the tests, and I kept those failures in the logs.

## Remaining limitations
The free host runs its own JavaScript check, so a visitor without JavaScript cannot read the site; I could not change that. Subject and project lists are drawn by JavaScript. Security headers cannot be set on this host, so the policy is a meta tag. The suite ran only in Chromium (Edge). The Kazakh and English texts began as AI drafts; they were reviewed by an agent and need a careful check by a native reader, and some wording is still my judgement. Manual testing by a second person is described in `04_testing.md`; I only report what that person really did.

## Next improvement
The most valuable next step is a native-speaker review of the Kazakh text, followed by running the same suite in Firefox. After that I would add a short no-JavaScript fallback that lists the subjects and projects as plain HTML.
