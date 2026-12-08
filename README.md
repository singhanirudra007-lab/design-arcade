# Design Arcade

Design Arcade is a browser-based practice space for product and interface designers. Pick a course, try a design decision in a lesson, then test your recall in a five-round quiz. The progress dashboard connects completed lessons to the syllabus and shows which days you practiced.

![Design Arcade hero with the headline Good design starts with practice and a fan of colorful lesson cards](docs/images/hero.png)

[Quick start](#quick-start) · [Curriculum](#curriculum) · [Project structure](#project-structure) · [Deployment](#deployment)

## A tour of the landing page

The hero introduces practice through a fan of illustrated cards. The six outlined course cards below it open the course syllabi. Further down, the “Why learn with Design Arcade?” section shows examples of a visual hierarchy exercise, a quiz, design feedback, and weekly practice. Its interactive chart counts practice days per week and labels the sample history shown to new learners.

<details>
<summary>View the full landing page, from navigation to footer</summary>

![Full Design Arcade landing page showing the hero, six courses, practice examples, weekly activity bars, design review questions, and lesson invitation](docs/images/landing-page.png)

</details>

## Quick start

Use Node.js and npm. The included build was checked with Node.js 24. From the directory containing package.json, run:

```sh
npm ci
npm run build
npm start
```

Open **http://localhost:3000**. The server reads the optional `PORT` environment variable at startup. The repository includes the compiled browser bundle and stylesheet, so you can also run `node server.mjs` immediately after extracting the project. Rebuild after changing the frontend source. Restart Node after changing the server or its imported question data.

## Curriculum

The six syllabi contain 81 entries, including two introductory HCI readings. Course pages show the intended audience, skills, time estimate, and expandable modules. Learners can start with the suggested entry or select a lesson from the syllabus.

| Course | Entries | What learners practice |
| --- | ---: | --- |
| Visual foundations | 14 | Guide attention through hierarchy, contrast, spacing, scale, typography, color, and composition. |
| Laws of interaction | 22 | Apply principles such as Fitts’s law, Hick’s law, Gestalt grouping, and the goal-gradient effect to interface decisions. |
| Human–computer interaction | 12 | Connect HCI fundamentals to ten usability heuristics, including system status, error prevention, and recovery. |
| Design systems | 10 | Move from foundations and tokens to component behavior, contributions, releases, and adoption. |
| Information architecture & flows | 8 | Distinguish IA, sitemaps, task flows, and user flows. Choose an artifact for a software or brand problem and test the resulting structure. |
| UX Research | 15 | Frame a question, recruit participants, choose and conduct a study, interpret evidence, and communicate the decision it supports. |

## Using the app

| Area | Entry point | What to try |
| --- | --- | --- |
| Learn | `/#learn` | Choose a course, expand a syllabus module, and open a lesson. |
| Course overview | `/#subject/ux-research` | See the research curriculum and start or resume studying. |
| Quiz arena | `/#arena` | Practice solo, join random matchmaking, or create a private room and share its code. |
| My progress | `/#progress` | See courses you have started and expand a module to find completed lessons. |
| Practice history | `/#progress/streak` | Browse weeks, select a day, and inspect practice activity. |
| Account | `/#account` | Edit your name or picture, compare plans, manage local data, or read support answers. |

### Quiz rooms

The Node server manages live rooms and checks answers against its question bank. A random room starts when three players join. A private host can start with two to four players. Each game has five rounds with an 18-second answer window. Correct answers earn 100, 75, 50, or 25 coins according to their order of arrival in the round. The reveal explains the answer before the next question.

The browser exchanges JSON with five same-origin POST endpoints. `/api/join` creates or joins a room and returns a player token. `/api/state` polls the room, `/api/start` starts an eligible private game, `/api/answer` submits a response for the current round, and `/api/leave` exits. Subsequent requests identify the room by code and the player by token.

### Progress, accounts, and privacy

The app stores profile details, picture, lesson progress, practice dates, game totals, coins, and saved feedback in this browser under `design-arcade-v1`. Switching browsers, devices, or site origins gives the learner a separate record. **Account → Privacy and data** offers a JSON download and local deletion. **Help and support** saves feedback on the device. The Free plan includes the current learning experience. The Pro listing is informational.

Live games send the player’s display name and answers to the server. Other room members can see names and scores. Rooms live in server memory and expire after inactivity. Restarting the process clears active rooms. The ZIP contains the application and course content. Personal profiles and learner history live in each learner’s browser.

## Project structure

| Path | Responsibility |
| --- | --- |
| `main.tsx` | React entry point, navigation state, profile avatar, footer, and initialization of the learning app. |
| `arcade.mjs` | Hash routing, course and lesson screens, course guides and module groupings, progress, account views, and quiz interactions. |
| `public/content.mjs` | Course tracks, lesson content, solo questions, and shared answer evaluation. |
| `arena-questions.mjs` | Multiplayer question bank used by the server. |
| `server.mjs` | HTTP entry point, static asset routes, room membership, timers, and scoring. |
| `components/`, `lib/` | Shared React UI, review disclosures, navigation and button components, and class-name utilities. |
| `arcade.css`, `navigation.css` | App layout, typography, component styling, responsive rules, and Tailwind entry point. |
| `public/index.html` | Browser entry document. |
| `public/app.mjs`, `public/style.css` | Generated JavaScript and CSS served to browsers. |
| `docs/images/` | Screenshots embedded in this README. |

The frontend combines React and TypeScript for the outer shell with a JavaScript module that renders the learning screens. Hash-based navigation lets course and lesson links open directly on the same server route. The build type-checks TypeScript, bundles JavaScript with esbuild, and compiles CSS with the Tailwind CLI.

### Editing a course

1. Open the track in `public/content.mjs` and edit its entries. Preserve existing lesson IDs when revising copy because saved completions and lesson URLs use those IDs.
2. Review the matching course guide in `arcade.mjs`. Its ordered module counts divide the course sequence into syllabus groups. When adding or moving lessons, update the counts so every entry appears in the intended module.
3. Run `npm run build` and open the course through Learn. Check the syllabus order, complete a lesson, and confirm its status under My progress.

## Deployment

Use a host that runs a long-lived Node.js process. Set the project root to the folder containing package.json. Install dependencies and build with `npm ci && npm run build`, then start with `npm start`. The server binds to all interfaces and uses the host’s `PORT` value. Serve the frontend and the multiplayer API from the same origin.

Use a single running instance for the current in-memory room implementation. Multiple instances would need shared room state or routing that keeps every player in a room on the same instance. GitHub can host the source repository. GitHub Pages serves static files only, so the complete quiz experience requires a Node host.

## Uploading to GitHub

Extract the ZIP. In a new repository, upload the **contents** of the extracted folder so that `README.md`, `package.json`, `server.mjs`, and the source directories appear at the repository root. Preserve `docs/images/` so GitHub can render both screenshots. Keep the lockfile and the compiled public assets in the upload. The included .gitignore excludes installed dependencies and local environment files.

## Checking a deployment

- Open Learn and choose UX Research. Expand a module and open a lesson from it.
- Finish a lesson, visit My progress, and check the completion mark and practice history. Reload to confirm the browser retained the record.
- Open the quiz arena in two separate browser sessions. Create a private room in one, join by code in the other, and start the game. Both should see the same question and reveal.
- If a preview returns 503, check that the Node process is running and the preview or host forwards to its listening port. If the landing page works but live rooms fail, check that the host forwards POST requests under `/api/` to the same Node service.
