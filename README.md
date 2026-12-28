# cert-study-platform

Study guides for IT certifications, live at https://learnitcerts.vercel.app. The home page (`index.html`) lists every certification. `netplus.html` is CompTIA Network+ (N10-009): all 25 objectives with interactive diagrams, simulated Windows, PowerShell, Linux and Cisco IOS consoles, performance-based questions, subnetting practice, flashcards, a study plan, and a timed practice exam. `sc200.html` is Microsoft SC-200. An AZ-900 cram and a Security+ facts page live under `pages/`.

Plain static files, no build step:

```bash
npx serve .
```

Checks (the second needs Playwright available to node):

```bash
node tools/check.js
node tools/smoke.js
```

`CLAUDE.md` covers the architecture and content rules.
