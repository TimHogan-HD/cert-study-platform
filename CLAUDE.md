# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development

**No build toolchain.** There is no `package.json`, bundler, or compilation step. Serve the repo root with any static file server:

```bash
npx serve .          # or
python3 -m http.server 8080
```

**API function** (`api/explain.js`) runs as a Vercel serverless function. For local testing it requires the `ANTHROPIC_API_KEY` environment variable and the Vercel CLI (`npx vercel dev`).

**`tools/`** holds the dev utilities. `check.js` checks modules, lessons, quizzes, links and the API topic list; `smoke.js` opens every page at two widths and clicks through every interactive feature; `shot.js` screenshots one page in dark, light, and mobile; `snap.js` screenshots every page and compares two snapshot sets pixel by pixel. `fit.js` finds components that fall out of their boxes: it opens every page at five widths, clicks through every figure, and measures boxes and text after each click. `jitter.js` presses every button of every figure and reports a control that moves away from the pointer, a button that changes size, a figure that jumps to another height, and anything that changes while the lesson menu slides (`jitter.js obj-1-7` for one page, `--shard 1/4` to split the run). `one.js` opens every practice page of every course at three window sizes, goes through every lab, task, part and tab, and fails if anything needs the page to scroll (`one.js netlab` for one page, `--shard 1/4`); it finds the pages in the catalogs, so a new one is never missed. CI runs `check.js`, `smoke.js`, `fit.js` and `one.js` on every PR (`.github/workflows/check.yml`). Nothing under `tools/` is part of the site. All but `check.js` need Playwright available to node (`npm i -g playwright` locally; the Claude Code web environment already has it, so skip the install there).

## Architecture

The guide is a set of ES modules that started as a claude.ai artifact for Network+, and the same files still run in both places. `netplus.html` is the one file that differs (it is the artifact's `index.html`): its `<meta name="tutor-api">` tag tells `js/site.js` that this is the public site.

Each course has its own page and shares every script: `netplus.html` is Network+, `sc200.html` is SC-200, `ms700.html` is MS-700 and `secplus.html` is Security+, marked with `<meta name="course" content="sc200">`. `index.html` is the home page, where a reader picks a course. Network+ used to live there, so it sends any link with a hash (`index.html#obj-2-2`) on to `netplus.html`. Keep that redirect, or old bookmarks break.

| Path | What it holds |
|---|---|
| `index.html`, `js/home.js` | Home page: a card per course in `certs/index.js` with the reader's progress, and the `PAGES` list in `js/site.js` below them |
| `netplus.html`, `app.css` | App shell and all Network+ styles |
| `js/course.js` | Which course the page shows (`cert`), read from the `course` tag |
| `js/app.js` | Hash router (`#home`, `#dom-1`, `#obj-1-7`, `#lab`), sidebar, search, and most page views. Anything specific to one course comes from its catalog |
| `js/site.js` | The lesson menu's show and hide buttons: the site's name at the top of the menu hides it, and while it is hidden `.menu` in the top bar brings it back. Site-only parts: home and theme at the far right of every top bar (`topButtons`), certification menu, tutor over the API, redirects from the previous site's `#/netplus/...` links |
| `js/motion.js` | Motion for the whole site: the crossfade of a page or theme change (`swap()`), the scroll position that Back returns to (`place`), and one click listener that makes every figure glide to a new height and the picked look slide. No figure needs code for it. The CSS part is under "Motion" in `app.css`. Readers who ask for reduced motion get none of it, and neither do the tools, except the `MOTION` scenarios in `smoke.js` |
| `js/jump.js` | The buttons to the top and the end of a page, on any page much higher than the window. On phones they show only while the page scrolls |
| `js/turn.js` | The amber "Your turn" title bar of a figure that asks something (not on pages under "Hands-on practice", which are all exercise), and the quiet "Done" once it is answered. It reads both from the figure's parts, so a new task figure built from `kq-task`, `kq-bar` and `kq-msg` gets it by itself. A figure of another shape goes in `ASKS` and `done()` |
| `fonts/` | Geist and Geist Mono, served from the site and preloaded, so text never changes face after it is drawn |
| `js/store.js`, `js/merge.js` | Progress, in localStorage under `certstudy.progress.v1` (an artifact also syncs it to the reader's account), and the three-way merge both kinds of sync use |
| `js/sync.js`, `api/progress.js` | Site-only sync between devices: the dialog and client, and the function that stores progress in Redis |
| `js/ui.js` | Quiz and flashcards |
| `js/ready.js` | Saves each graded answer (right, guessed, wrong), and the readiness score and page built from them. It says to book the exam only when the score is high enough and the latest full practice exam scored 800 or more |
| `js/widgets.js`, `components.js`, `components2.js`, `subnet.js` | Interactive figures, looked up by name from `data-w` |
| `js/diagram-layout.js`, `js/sim-map.js` | Layout for `diagram()` and for the simulation maps. Both draw at full size for the width they get, so text is never scaled down |
| `js/teach.js` | Figures that teach: `start` (the problem and the one idea), `worked` (an example with the thinking shown), `ask` (a question after an idea, with a reason for every answer), `recall` (answer from memory) |
| `js/net/`, `js/terminal.js` | The simulated network: `model.js` is the state and fault scenarios, `engine.js` forwards packets, and there is one file per shell. `ps-files.js` adds the everyday PowerShell commands (files, services, programs) and the practice folder `C:\Lab` |
| `js/netlab/`, `netlab.css` | The network and packet lab (`#netlab`). `model.js` is the network a reader builds (same device shape as `js/net/model.js`), `sim.js` carries every frame from device to device and answers the same calls as `js/net/engine.js`, so the consoles run on both (they ask `E.sim` where the two differ). `starts.js` holds the ready-made networks and the random one. `nat.js` is address translation and its table, `firewall.js` judges packets the way a FortiGate does (sessions, rules from the top down, port forwards, NAT), `js/net/fortios.js` is its console and `fwpanel.js` its forms, and `js/net/acl.js` reads and judges Cisco access lists; `ios.js` offers their commands only here, because the Terminal lab's engine does not apply them. The internet is one device (`SITES` and `lineOf()` in `model.js`). `packets.js` writes real bytes, reads them back, and holds the display filter language. `analyzer.js` is the packet analyzer, which needs only `[{ no, t, bytes }]`, so a ready-made capture works in it too. `wifi.js` is the radio: the drawing is a floor of 40 by 28 m, so the distance gives the signal, and channels disturb each other; `sim.js` links each laptop to its access point, and `wifipanel.js` holds the settings of both. `missions.js` holds the broken networks, in groups of the same size (`GROUPS`), with those for Wi-Fi in `wifilabs.js` and the addressing labs in `planlabs.js` (the reader types a plan into the table of `planpanel.js`, `judgePlan()` names each mistake, and the routers take the plan over). `judge.js` has the checks they share. Each group is named after its job. A broken network breaks one thing in a working network, and is judged by what works afterwards. That network comes from `layouts.js`, which draws another layout, addresses, VLANs and ports for every seed, so no text may name a fixed device or address. `check.js` repairs every mission on every layout. `record.js` writes ready-made captures, and `cases.js` asks questions about them (`certs/secplus/captures.js`, shown at `#packets`). `check.js` runs a network and checks its packets. After a change to `packets.js`, save a capture and compare it with `tshark -r` |
| `js/pages.js`, `one.css` | The frame of every practice page: `.wrap.one` is as high as the window, with a heading of one line (`.one-h`) and the rest (`.one-b`). `tabHead()` and `pageTabs()` give a page tabs in its heading, `halves()` shows one half at a time on a phone, `pages()` splits what is too long into "Part 1 of 2", and `groupList()` draws a list of labs by group |
| `js/labrow.js` | The row of labs under the heading of every page with several labs: a numbered, named card per lab, and tabs above it when there are more than ten (`.lr` in `app.css`). The consoles of SC-200 and MS-700 list their labs in the course's `exercises.js`, and `check.js` compares it with the lessons |
| `js/labs.js` | Portal labs for any course: draws a practice admin portal from data and checks the tasks against its state. The format is at the top of the file |
| `js/pbq.js`, `js/sim.js`, `js/plan.js`, `js/tutor.js` | PBQ lab, network simulations, study plan, tutor |
| `js/pbqday.js` | Exam-day mode of the PBQ lab, in every course that has one: a set as large as the full exam's, or one PBQ, in a `<dialog>` over the whole window, with a clock, no hints, Reset All Answers, and the score at the end. It uses the same PBQs with `exam: true`, so a new PBQ is in it by itself. Deep labs stay out |
| `js/exam.js` | Practice exam. A course whose entry in `certs/index.js` has `cases` gets the Microsoft style: a case study, single questions with answer grids, and a yes or no set, where a finished part stays closed. The sizes are the catalog's `exam.modes`. Each exam takes questions the reader has never answered first, then the ones answered longest ago |
| `js/kql/` | KQL (Kusto Query Language): `engine.js` runs queries, `chart.js` draws their `render` step, `console.js` is the console and the `kql*` figures. `editor.js` gives suggestions and underlines mistakes as the reader types, with Microsoft's language engine from `vendor/kusto/` in a worker (`lang-worker.js`). The engine is 0.5 MB, so it loads on the first click into an editor. A query box gets it with one call to `assist()` and a `.kq-live` button below it. `check.js` proves that it accepts every right answer. Loaded only by pages that use them |
| `js/desk.js`, `certs/sc200/incident.js` | The incident desk (`#desk`): one attack worked from the queue to closing it, in five steps with the query console and response actions. `incident(seed)` renames the people, devices, addresses and apps of the whole practice company, so every new incident differs, and a task is judged by what is true afterwards. The format is at the top of `incident.js`. `check.js` solves it for 12 seeds. To use the query console on other data, give `kql()` a `db`, and `tap` to make its results tappable |
| `js/soc.js` | Security operations figures: `ruletuner` (runs a Sentinel rule's query on the practice data for every scheduled time), `liveresp` (practice live response console), `windows`. Loaded only by pages that use them |
| `js/forms.js` | Figures any course can use that need no practice data: `form` (a portal screen to fill in), `triage` (pick the rows that matter), `steps` |
| `js/teams/` | The PowerShell console of MS-700: `ps.js` is a small PowerShell that knows no Teams cmdlets, `cmds.js` holds those, `console.js` draws the console (`pwsh`) and code blocks (`pscode`) |
| `js/cmdtips.js` | Explains a command on hover, tap or Tab, everywhere in a course that has `commands` in `certs/index.js`, except where the reader is tested. The texts are in the course's `commands.js`, by the job they are for, and the console page lists them. A language other than PowerShell exports `LANG` there |
| `js/cmdsearch.js` | Search for commands by key words or by a goal in plain words, in a course that has `jobs` in `certs/index.js` (the course's `jobs.js`). It knows no language: the jobs, same-meaning words and rules come from the course, and the format is at the top of the file. `check.js` asks it the searches in `TESTS`, and runs every KQL example and query |
| `js/cmdlist.js` | The list of every command of a course, used by all four command pages: a row of areas, the topics of the picked area, and the picked topic's commands beside them (one drop-down menu on a phone). `AREAS` in the course's `commands.js` holds the areas and one plain line per topic, and `check.js` asks for it. Keep an area to 7 topics and a topic to about 12 long names, so that the list fits one screen |
| `js/cmdnames.js`, `js/cmdlab.js` | The same help for the consoles of Network+. `cmdnames.js` finds which command a line is, for names of several words and Cisco's short forms (`sh ip int br`). `cmdlab.js` draws the search and the list on the Terminal lab page. In `certs/netplus/jobs.js`, each line starts with where it runs (`w>` cmd, `p>` PowerShell, `l>` Linux, `s>` switch, `r>` router), and `check.js` runs it there. A command that the lab can't run goes in `NOT_HERE` in `commands.js`, and in `IN_NETLAB` too if the network lab runs it |
| `js/acro.js` | Spells out the first use of each acronym on lesson pages, from the course's `acronyms.js` |
| `certs/index.js` | Certification registry |
| `certs/netplus/` | `catalog.js` (domains, objectives, official bullets, exam facts, home page text, practice pages, study plan tasks), one `obj-X-Y.js` per lesson, `bank.js` (extra exam questions, added per domain in `bank-1.js` to `bank-5.js`; append only, since progress is saved by position), `pbq.js`, `sims.js`, `ports.js` |
| `certs/sc200/` | The same, plus `data.js` and `schema.js`: the query console's practice company, 23 tables around one attack on December 14, 2026. Lessons quote its row counts, so changing the data can make a lesson wrong. `fig-X-Y.js` holds the figures only one lesson uses |
| `certs/ms700/` | The same as `sc200/`, with `tenant.js` as the console's practice company. Lessons quote its people, teams and policies. `bank-*.js` hold the extra exam questions, answer grids (`GRIDS`) and yes or no sets (`SETS`), and `cases-*.js` the case studies. All are append only. `labs-*.js` hold the admin labs, gathered in `labs.js` |
| `certs/secplus/` | Security+ SY0-801, the same shape. `logs.js` is the practice company of the log viewer: seven logs of one attack. Lessons, labs and questions quote its lines, times and addresses. `bank-*.js` hold the extra exam questions (append only), `sims.js` and `pbq.js` the performance-based questions, `labs.js` the admin labs. `fig-commands.js` is the Commands page: there is no console, so `jobs.js` lines are shown and not run. `casefile.js`, `fig-kit.js` and `fig-tasks.js` are three exercise frames (cases, Check, Show answer, Start over): use one of them for a new figure |
| `js/breakin.js`, `js/breakin/`, `js/breakin-worker.js` | Break-in labs: a practice website to attack and then repair. `js/breakin/` has one file per kind of website: `login.js` (SQL injection against a real SQLite database), `files.js` (directory traversal on a practice disk), `forge.js` (request forgery, with the cookie rules of a browser). The worker runs the code in the editor, fresh for each run, and is stopped after 2 seconds. Results are judged by what happened, so any attack or repair that works counts. A lab is data (`certs/secplus/breakin-*.js`, listed in `breakin.js`, shown at `#breakin`), and the format is at the top of `js/breakin.js` and of its kind. `jitter.js` does not see these pages, so a scenario in `smoke.js` checks that nothing moves |
| `js/fwlog.js` | Firewall log labs (`#firewall` in Security+): find the line that should not pass, then change the rules. The network lab's firewall judges them (`decide()` in `js/netlab/firewall.js`, edited in `fwpanel.js`), by which traffic passes afterwards, so any repair that works counts. A lab is data (`certs/secplus/fwlogs.js`), the format is at the top of `js/fwlog.js`, and every opening draws new addresses and a new log, so no text may name a fixed one. `check.js` repairs every lab on 40 drawings |
| `vendor/sqljs/` | sql.js 1.17.0 (SQLite as WebAssembly, MIT), unchanged from npm. Loaded only by the break-in lab |
| `js/logs.js` | The log viewer (`logdesk`): filter, count, and tasks solved by tapping the line that proves it. Loaded only by pages that use it |
| `sc200.css`, `ms700.css`, `secplus.css` | Styles only that course uses, linked by its page. A lesson's own figures have its prefix (`.l21f-` for 2-1f) |
| `pages/az900.html` | The AZ-900 6-day cram, in the same design as the courses but not one of them: one `<article>` per day, all in the file. `az900.js` shows one at a time (`#day-3`, `#d3-4` for a section) and builds the menu from the headings; `az900-teach.js` holds what the teaching figures of days 1 to 5 say (`check.js` asks the same of them as of a lesson); `az900.css` holds what `app.css` lacks. `#practice` and `#exam` use the shared quiz and `js/exam.js` |
| `certs/az900/` | Only for the practice questions and the practice exam of the cram. `catalog.js` has the exam sizes and which day teaches each objective, and is not in `certs/index.js`, because the cram has no lessons. `bank.js` holds the questions and answer grids, append only |
| `pages/secplus.html` | Sends old bookmarks to `secplus.html` |

### Adding a course

1. Copy `sc200.html`, and change its title, description, headings, `course` tag and `data-cert`. Give the cert a hue in the "colour for each cert" block of `app.css`.
2. Add `certs/<key>/catalog.js` (use SC-200's as the model; `blurb` is its text on the home page), `domains.js` and `acronyms.js`, and an entry in `certs/index.js`. The certification menu and the home page fill themselves in.
3. Set `teach: true` in the catalog, so that `check.js` asks for the teaching figures in every lesson.
4. While lessons are missing, set `status` in the catalog. `check.js` then accepts gaps. A practice page with a `soon` text is listed as not ready, and one with `page` loads its own module.

Lesson ids are the objective number, with a letter when one objective needs several lessons (`3-1a`). Such a course gives each objective a short name in the catalog's `groups`, which heads the lessons in the menu and lists. Ids can repeat between courses: Network+ progress sits at the top level of the saved object, and every other course has its own copy of that shape under `courses.<key>`. `store.get` and `store.set` already point at the right one, and sync uses `store.all`. Tutor topics of other courses start with `<key>/`.

### Lessons

A lesson module exports `sections` (each with `covers`, the indexes of the official bullets it satisfies), `data`, `traps`, `cards` and `quiz`. `check.js` fails if a bullet is not covered. A figure is `<div data-w="explorer" data-d="key"></div>`, with its data in the lesson's `data.key`.

**Lessons teach, they don't only inform.** A reader should be able to explain why, and solve a case they have not seen. So open with a real problem and the idea that solves it, give the reason before the table, show a worked example before the exercise, ask "why" after each idea, and end with recall. Teaching never replaces exam facts: every fact the exam can ask for stays in the lesson, where a reader sees it. A course with `teach: true` in its catalog must have all of this, and `check.js` enforces it: `data.start`, `data.recall`, three or more `ask` figures and a `worked` one. In a course without it, `check.js` asks the same of any lesson that has `data.start`. The page places `start` and `recall` itself. `obj-2-1c.js` of SC-200 is the model. The reason on a wrong answer explains the mistake without naming the right one.

A figure that only one lesson uses goes in a `fig-*.js` next to the lesson, and the lesson exports it in `widgets`. Load it with `import()` if it imports `js/store.js`, because `check.js` runs lessons without a browser. If it has a Show answer button (`data-a="show"`), `smoke.js` checks by itself that every step accepts that answer.

**Portal labs** are data in `certs/<key>/labs*.js`, switched on by `labs` in `certs/index.js`. A task's `test` looks at the result, never at the way there, and `how` gives the steps that `smoke.js` replays through the page, so "Show me how" is always right. `check.js` checks that nothing is solved at the start.

**The guides exist first of all to get a reader through the exam.** Every topic of the official outline needs exam questions, not just a mention in a lesson. Don't let the right answer be the longest option more often than chance.

**Exam questions** beyond the quizzes are in `certs/sc200/bank-*.js` (questions, grids and yes or no sets) and `case-*.js`. Append only, because progress is saved by position. Before you add some, have someone answer them without the key.

To add a shared widget, write the function, add it to the exported map in its file, and add a scenario to `tools/smoke.js`.

**Domain pages** (`#dom-1`) open from a domain's heading in the menu and say what the domain is about before its lessons. Their texts are in `certs/<key>/domains.js`, in the format above `domain()` in `js/app.js`, and `check.js` asks for a line for every objective. In the AZ-900 cram, a heading opens its day.

### The tutor and the API key

`api/explain.js` answers only what the site can ask: the four starters on each lesson, "why" for a known quiz question, and the `.ai-explain-btn` topics in `pages/`. It builds the prompt itself from `api/_topics.js` (underscore so Vercel does not deploy it as a second function), so the key can't be used as a general-purpose model. After changing a lesson or a topic, run `node tools/check.js --fix` to regenerate that file; CI fails until you do. In an artifact the tutor takes free-text questions instead, because there it runs on the reader's own Claude account.

**The tutor is currently switched off** because Vercel has no `ANTHROPIC_API_KEY`. An empty `content` on the `tutor-api` tag hides every tutor and "Explain differently" button. To switch it on, add the key in Vercel, then set `content="/api/explain"` in `netplus.html`, `sc200.html`, `ms700.html`, `secplus.html` and `pages/az900.html`.

### Progress sync

A sync code is the whole sign-in: 80 random bits, stored only as a hash. `api/progress.js` keeps one JSON object per code and refuses a save made against an old version, and the device then merges and retries. `js/merge.js` names no progress fields, so new ones sync without changes: give a record a numeric `t` (its time) and the newer copy wins, with `best`, `runs` and `n` never going down. The limit is 256 KB for the whole object. Change progress only through `store.set`, and read it fresh inside, because a sync can replace the object.

**Sync is currently switched off** until Vercel has a Redis database. An empty `content` on the `sync-api` tag in `index.html`, `netplus.html`, `sc200.html`, `ms700.html` and `secplus.html` hides it. To switch it on, connect Upstash Redis to the Vercel project (it adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`), redeploy, then set `content="/api/progress"`. A bare GET of `/api/progress` answers 503 without the database and 401 with it.

### Storage keys

`certstudy.progress.v1` holds progress, `certstudy.sync.v1` the sync code and last agreed copy, `csp-theme` the theme, `csp-menu` whether the reader hid the lesson menu, `csp-ai-calls` the daily tutor count, `csp-netlab` the network built in the network lab, `csp-netlab-seen` the layouts of its last broken networks, `csp-netlab-saved` the networks saved by name, `csp-netlab-split` the width of its drawing. The AZ-900 checklists use their `data-store` value verbatim as the key (`az900v2-cloud`, …). Renaming any of these loses readers' saved progress.

## Design and content rules

- **A correction on one page counts for all five guides.** Look for the same flaw everywhere, and fix it in the same change.
- **New tools and labs are accurate, functional and scalable.** Build them into the site, and don't send readers elsewhere. They feel like the real exam or product, draw new details each time a lab opens where they can, and keep finished steps when a reader goes back.
- **Interactive first, few words.** One-line `lede` per section, with the content carried by figures. Long text goes in `<details class="deep">`.
- **Short pieces, not paragraphs.** One idea in a block of text, then a figure, list or table, and never two paragraphs in a row. Comparisons become tables, sequences become numbered lists, reasons and conditions become 2 to 4 bullets with a bold lead. Keep the "why" and every fact. In lessons with `data.start`, `check.js` enforces word limits. A `worked` cell or `recall` answer can be a list: the point, then its bullets.
- **Every practice page fits on one screen.** The owner: "If we're doing a lab and I can't see the whole lab without scrolling, it is wrong. Flat out." Labs, tools, consoles, PBQs, exam questions, quizzes and lists use the frame of `js/pages.js` and `one.css`, in every course, at any desktop window size. What does not fit becomes a tab, a part or a menu, never a longer page. **Phones are the exception** (the owner: "Most of what I'm saying is for desktop"): a page whose tool is squeezed there gets `data-phone="scroll"` on its `.wrap.one` and may scroll below 700px, with the task pinned under the top bar and every box still at a fixed height ("a phone" in `one.css`; the Packet lab, both consoles and the lists of labs do). `one.js` allows it there. Only long output, code, and reference lists scroll, inside their own box (`LIST` in `tools/one.js`). The frame follows its container, not the window. Keep instructions in one line or behind a button. Nothing in it moves when a tab or a packet opens: bars have a fixed height, and what opens lies over its neighbour (`data-layer` tells `fit.js`). Lessons may scroll.
- **A long reference list shows one topic at a time,** so nobody scrolls past the rest. A heading says what the list is, and every topic says in plain words what it is about: a reader who has never heard of dial plans must know what is behind the name before the click. The order makes sense: small groups by purpose, A to Z inside. A bare list of names failed here. Commands use `js/cmdlist.js`.
- **Comparable things show side by side.** Don't hide a comparison behind clicks: start with the table view. Use the width there is, and leave no large empty areas.
- **Sequences are static.** Message flows (TCP, DHCP, …) show every step and its explanation top to bottom. Don't turn them into click-to-advance steppers.
- **Show a query whole, the way the editor shows it.** A figure that takes a query apart (`kqlflow`, a `worked` example with `query`) also shows it in one block with line numbers. For a query on its own, use `kqlcode`, not one line of inline code.
- **Traffic diagrams show the reply too.** Flows loop the request, then the return path; a one-way flow says why. Draw every device that the steps name, and keep the drawing in view while the steps run.
- **Everything stays inside its box.** A port, badge or label belongs wholly inside the box it describes or wholly outside it, never across the edge. `fit.js` fails on it. Lists stand in straight columns, and menus are even.
- **Nothing changes height when a reader selects or steps.** Put varying captions in `.dstk`, which sizes to the tallest. The only exceptions are under "Motion has a job" below.
- **One set of sizes.** Controls are 32, 36, 40 or 44px high, corners 6, 8, 10, 12 or 14px, and a figure's side margin is 16px. Text is whole pixels. Times are `--fast` and `--mid`, and `--slide` for the lesson menu.
- **A picked button never changes its font weight,** because that changes its width and moves its neighbours. Use `-webkit-text-stroke: var(--bold)`.
- **No visual jitter, in anything you change.** The owner has asked for this many times. A press moves only what it is about: no text wraps anew, no neighbour shifts, no box changes size, and no picture of an old layout fades over a new one. Look at the movement frame by frame with motion on, not only at the start and the end, and run `jitter.js` on every page you touched. Where no check covers the movement, add one, as `slideMenu()` in `tools/pw.js` does for the lesson menu.
- **Nothing moves from one lab, exercise or question to the next.** Labs are picked the same way in every guide: one row of numbered, named cards below the page's heading, drawn by `js/labrow.js`, never bare numbers or a drop-down. Long jobs that open a page of their own (admin labs, PBQs) are a list of the same cards. The boxes below have one size for all of them: put the texts of every lab on top of each other in `.dstk`, or give the box the height of the longest. A hint or an answer lies over its neighbour, or in a box that is already there. `switchOver()` in `tools/pw.js` measures it, and every page that switches in place is listed in `smoke.js`.
- **Hiding the lesson menu never changes the page's width.** The page is laid out for the room beside the menu and glides to the middle as one block, and the top bar stands still.
- **Motion has a job:** it shows what changed or where it went. A figure may grow once for its longest text, and `js/motion.js` holds that height. A press that adds or opens something, so it has to change the height, gets `data-grow="ok"` for `jitter.js`.
- **Amber title bars mean "your turn", and nothing else.** A figure that asks is amber until it is done, and one that informs never is. Hands-on practice pages have none.
- **The page being read has an outline in the lesson menu,** in every course and the AZ-900 cram.
- **Write for beginners,** and spell out acronyms. Explain a mark or a colour key in plain words, next to what it marks. The question or task a reader has to answer stands out from the text around it.
- **Name a lab after its job, so that the name loosely says what it is for** ("Fix DHCP so PCs get an address", "Set up device groups"). A bare term ("Trunk") and a user's complaint ("No PC gets an address") both failed. A group of labs is named the same way. Figures and sections are named after their topic or job in a few plain words. No story, joke or riddle. If the plain name gives the answer away, name what the reader looks at.
- **Colours come from the tokens** at the top of `app.css`, which use `light-dark()`. Text a student needs uses `--ink` or `--ink2`; `--mut` is for secondary labels.
- **Slate blue surfaces, quiet colour.** Plain grey read as monotone, and saturated colour everywhere read as artificial, so stay between the two. The surfaces are the same slate blue on every page: `--page` is behind everything, `--panel` is the inside of a figure, `--bg` is a box on either, and `--panel2` is table heads. The dark page is not near-black. No hard edges between colours: a page head fades into the page.
- **Colour only where it tells the reader something.** A lesson's page head (`--head`), labels (`--lab`) and small marks take its domain's hue, which `js/app.js` sets on the root (`--dom`, `--deep`, `--tint`). Figure title bars (`--bar`) stay slate.
- **Each cert has its own colour, and only in the frame:** `data-cert` on a page's `<html>` picks it (the "colour for each cert" block of `app.css`), and it tints the lesson menu, the cert's name in the top bar, the head of pages that are not lessons, and the cert's card on the home page. Keep it out of figures, labels and buttons, where Security+ red would read as a mistake, and don't add a coloured line along the top of the window. A new course needs the attribute and a `--ch` hue that is not amber or green.
- **In the lesson menu, a row's parent is the box it sits in,** not an indent or a vertical line: an open domain is a tinted box, and the open objective is a card that lists every part (1.1a, 1.1b) with a check or an empty circle. Keep the parts in the menu, so none is missed. Each level has its own shade, strongest at the top. An objective with one lesson opens the same way as the rest. A press on a domain's name opens its list and its page, and a second press closes the list. The arrow beside it opens and closes the list only. A course opens with every list closed (no "next lesson" opened for the reader); only the lesson being read opens its own, and that stays open on a practice page, so the menu does not move.
- **A press on the menu's row for the open page goes back to that page's start.** A practice page that opens screens of its own (a list, then one item) goes in `INSIDE` in `js/app.js`. Every other page keeps what the reader did and scrolls up. Either way only the inside of the page changes, in one step: never `route()` or `swap()`, which fade the whole window (`goBack()` in `tools/pw.js` checks it).
- **Practice pages sit in three groups,** the same in every course: hands-on practice, test yourself, plan and reference, each from A to Z. `g` in the catalog's `practice` picks the group, and `js/app.js` does the sorting. AZ-900 has only the second.
- **Fills separate things, not outlines.** On the dark theme a static box has no border, and only things a reader can tap get one. Don't nest a box in a box without a reason.
- **Colour carries meaning.** `--key` is terms, addresses, and code. A category name sits on a 34% tint of its own colour. For text or a diagram line in a category colour, mix it with `--tone` (`tone()` in `js/components.js`).
- **Keep text contrast high in both themes.** By the APCA measure, aim for Lc 75 or more on sentences and 60 or more on labels. Don't dim text with `opacity` to show it is secondary.
- **Use the existing whole-pixel text sizes in lesson content.** Text a student reads is 14px or more; 12 and 13 are for labels and badges. Figure titles are 16px, so they stand out from the 14 to 15px text inside. Dim steps no further than `opacity: .65`.
- **Diagrams need a phone layout** (`mobile: { pos, groups }`, plus `wrap: [ids]` to put a box's second line on two lines), and tables of four or more columns stack into cards on phones.
- **Never put `display: flex` on a container whose content is prose.** Flex turns every text run and inline element into its own item, so a sentence renders as vertical strips.
- Material outside the official objectives is allowed, but tag it with `<span class="tag">beyond</span>`.
- **Implementing a handoff plan?** Load the `handoff-plans` skill first.

## Subagents

Use subagents whenever you judge they help (broad searches, parallel independent work, independent review, research). No need to ask first. Keep small, contained edits inline.

Per-role subagent models for pstack skills:

@~/.claude/pstack-models.md

## Finishing Work

**Every unit of work ends with the same sequence. Run it automatically — do not stop to ask whether to review, and do not stop to ask whether to merge.**

1. **Self-review the diff.** `git fetch origin main && git diff origin/main...HEAD`. Read every hunk as if it were someone else's pull request. Confirm the change is scoped to what was actually asked, that nothing unrelated crept in, and that there are no debug leftovers, stale comments, or duplicated content.
2. **Verify** — work the Verification checklist below. Render the affected routes, check both themes at 360, 390, 768 and 1440px, with light mode as carefully as dark, re-test any interactive component whose fragment you touched, balance-check the tags.
3. **Fix whatever the review and verification turned up, then re-review the result.** Never carry a known defect into a PR.
4. **Commit and push** to the working branch.
5. **Open a PR** if one is not already open for that branch.
6. **Wait for CI to be green.**
7. **Double-check.** Re-read the pushed diff one last time against the original request. Confirm every acceptance criterion is actually met, and that the PR body describes what shipped rather than what was planned.
8. **Merge to `main`,** then report what shipped.

Steps 1–3 are a real review, not a formality: the two defects that reached a PR in this repo — a flex container that shattered a paragraph into columns, and a plan item implemented against a stale description of the file — would both have been caught by reading the diff and rendering the page.

### Stop and ask instead of merging when

Ordinary content and component work merges automatically. Hold and ask first only if:

- The change is a matter of taste (a new look, colour or placement) that the owner has not picked yet. Show 2 or 3 pictures of it on the real page
- CI is red, or a render check shows a regression you cannot confidently fix
- The change **deletes content, renames files, or changes routes** — the structural layout is settled and reversing a bad route change is expensive
- The review surfaced a decision that is genuinely the user's: a handoff-plan item that appears wrong, a scope question, or contradictory sources
- The change touches credential or CORS handling in `api/explain.js`

## Verification

There is no build step, and CI only runs `check.js`, `smoke.js`, `fit.js` and `one.js`. Rendering problems are still yours to catch. Before committing:

- **Run `node tools/check.js`, `node tools/smoke.js`, `node tools/fit.js` and `node tools/one.js`.** CI runs all four; running them first saves a round trip. `fit.js <route>` checks one page in seconds, and `--shots <dir>` saves a picture of each problem. `smoke.js <text>` runs only the scenarios whose name contains the text.
- **Render the page; do not review by diff alone.** Layout bugs do not appear in a text diff:

  ```bash
  node tools/shot.js obj-1-7              # whole page, in dark, light, and mobile
  node tools/shot.js obj-1-7 .lesson      # one component
  ```

  Then **look at the PNGs** it writes to `tools/shots/` (gitignored). In the Claude Code web environment, Chromium is preinstalled at `/opt/pw-browsers`; don't run `playwright install` there.
- **Prove a refactor or CSS cleanup changed nothing.** Take a baseline from `origin/main` in a worktree and compare. `compare` exits non-zero on any pixel difference:

  ```bash
  git worktree add ../csp-main origin/main
  node tools/snap.js take /tmp/snap-main --root ../csp-main
  node tools/snap.js take /tmp/snap-head
  node tools/snap.js compare /tmp/snap-main /tmp/snap-head
  ```
- **Diff against `origin/main`, not `main`.** The local `main` ref goes stale fast. Use `git fetch origin main && git diff origin/main...HEAD`.
- **Only `main` deploys to production.** Branches get Vercel preview deployments (linked from the PR's Vercel check). Check the production deployment's timestamp before concluding a change did not take effect.
