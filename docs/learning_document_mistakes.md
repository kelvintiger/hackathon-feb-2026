# Knowl — Learning Document & Mistakes Log

## How to Use This Document

When you hit a problem that cost you more than 15 minutes, log it here. Future you (and your teammate) will thank you.

### Entry Format

```
### [Short title]
- **Date:** YYYY-MM-DD
- **Who:** Ethan / Adam
- **Symptom:** What you observed
- **Root cause:** Why it happened
- **Fix:** What solved it
- **Prevention:** How to avoid it next time
```

---

## Known Pitfalls (Pre-populated)

### Environment & Setup

#### Prisma SQLite → PostgreSQL Switch
- **Symptom:** Schema works in SQLite but fails on PostgreSQL
- **Root cause:** SQLite is more lenient with types. PostgreSQL requires explicit casts, and some features like `@default(cuid())` behave differently.
- **Fix:** Always test with `npx prisma db push` against PostgreSQL before deploying. Common issues: `String` fields that need `@db.Text` for long content, JSON fields need `Json` type (not `String` parsed as JSON).
- **Prevention:** Switch the schema `provider` to `"postgresql"` and test against a local PostgreSQL instance before deploying to Oracle. Or just use PostgreSQL from the start locally (Docker: `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:16`).

#### Node Version Mismatch
- **Symptom:** `npm install` works locally but fails on Oracle VM, or `next build` crashes
- **Root cause:** Different Node.js versions between dev machines and server
- **Fix:** Pin Node 20.x everywhere. Use `nvm use 20` locally.
- **Prevention:** Add `"engines": { "node": ">=20" }` to `package.json`.

#### Missing .env Variables
- **Symptom:** App starts but features silently fail (AI coach returns errors, DB connections fail)
- **Root cause:** `.env` file is in `.gitignore` (correctly), but new env vars weren't communicated
- **Fix:** Always update `.env.example` when adding a new env var
- **Prevention:** Check `.env.example` after every pull. App should fail fast with a clear error if required vars are missing.

---

### Deployment on Oracle

#### Security List vs Instance Firewall
- **Symptom:** Ports are open in OCI Security List but still can't connect
- **Root cause:** Oracle Linux has its own `firewalld` that also blocks ports
- **Fix:** Must open ports in BOTH the OCI Security List AND the instance firewall:
  ```bash
  sudo firewall-cmd --permanent --add-service=http
  sudo firewall-cmd --reload
  ```
- **Prevention:** Always configure both layers when opening a new port.

#### PM2 Not Surviving Reboot
- **Symptom:** After VM reboot, app is down
- **Root cause:** PM2 startup hook wasn't configured
- **Fix:** Run `pm2 startup` and execute the `sudo` command it outputs. Then `pm2 save`.
- **Prevention:** Part of initial server setup — don't skip `pm2 startup`.

#### PostgreSQL Connection Refused on Oracle Linux
- **Symptom:** `ECONNREFUSED :5432` after installing PostgreSQL
- **Root cause:** PostgreSQL's `pg_hba.conf` defaults to `ident` auth on Oracle Linux, which rejects password connections
- **Fix:** Change `ident` to `md5` in `/var/lib/pgsql/16/data/pg_hba.conf`, then `sudo systemctl restart postgresql-16`
- **Prevention:** Always configure `pg_hba.conf` during initial PostgreSQL setup.

#### ARM Architecture Compatibility
- **Symptom:** Some npm packages fail to install or build on Oracle ARM VM
- **Root cause:** Oracle Always Free uses ARM (aarch64), some native npm modules don't have ARM binaries
- **Fix:** Use `npm install --build-from-source` or find alternative packages
- **Prevention:** Test `npm install && npm run build` on the Oracle VM early. Don't wait until demo day.

---

### Data Model

#### JSON Fields Are Strings in SQLite
- **Symptom:** `JSON.parse()` needed everywhere when using SQLite, but not with PostgreSQL
- **Root cause:** SQLite stores JSON as text strings; PostgreSQL has native JSON type
- **Fix:** Use helper functions to parse/stringify JSON fields consistently. Or use Prisma's `Json` type and `provider = "postgresql"`.
- **Prevention:** Define JSON fields as `Json` type in Prisma schema if using PostgreSQL. If supporting both, create utility functions: `parseJsonField()` and `stringifyJsonField()`.

#### Draft Versioning Race Condition
- **Symptom:** Two autosaves create drafts with the same version number
- **Root cause:** Version is computed from `count(drafts where sessionId = X)` which can race
- **Fix:** Use `max(version) + 1` in a transaction, or use `@default(autoincrement())` scoped to session
- **Prevention:** Use a Prisma transaction for draft creation:
  ```typescript
  await prisma.$transaction(async (tx) => {
    const maxVersion = await tx.draft.aggregate({ where: { sessionId }, _max: { version: true } });
    await tx.draft.create({ data: { ...draftData, version: (maxVersion._max.version ?? -1) + 1 } });
  });
  ```

---

### UI State

#### Monaco Editor SSR Crash
- **Symptom:** `window is not defined` error when loading the coding workspace
- **Root cause:** Monaco Editor uses `window` and `document` which don't exist during server-side rendering
- **Fix:** Use `next/dynamic` with `ssr: false`:
  ```typescript
  const CodeEditor = dynamic(() => import("@/components/editors/CodeEditor"), { ssr: false });
  ```
- **Prevention:** Always lazy-load Monaco and any browser-only libraries.

#### State Not Updating After API Call
- **Symptom:** User saves a draft but the sidebar doesn't show the new draft
- **Root cause:** React state wasn't refreshed after the POST request
- **Fix:** After successful POST, either refetch the list or optimistically add the new item to state
- **Prevention:** Pattern: every mutation should `await fetch(...)` then `router.refresh()` or `mutate()` (SWR) or update local state.

#### Role Switcher Losing State on Navigation
- **Symptom:** Switching from tester to learner resets to tester on page navigation
- **Root cause:** Role stored in component state instead of persistent storage
- **Fix:** Store current role + user in localStorage or a cookie. Read on mount.
- **Prevention:** Use a context provider that initializes from localStorage.

---

### LLM / Evaluation Pitfalls

#### Scoring Prompt Returns Unparseable JSON
- **Symptom:** Scoring engine crashes with `JSON.parse` error
- **Root cause:** Claude sometimes wraps JSON in markdown code blocks or adds explanatory text
- **Fix:** Strip markdown fences before parsing. Use a regex: `response.replace(/```json\n?|\n?```/g, '').trim()`. Better: use Claude's tool use / structured output feature for guaranteed JSON.
- **Prevention:** Always use structured output (tool_use) when calling Claude for scoring. This guarantees valid JSON.

#### Effort Score Is Misleading If Drafts Are Trivially Different
- **Symptom:** Learner gets high effort score by making lots of tiny edits
- **Root cause:** Counting "number of revisions" without a meaningfulness threshold
- **Fix:** Only count revisions where the diff exceeds a character threshold (e.g., 50+ chars changed). Weight rubric improvement heavily (it's hard to game).
- **Prevention:** Design the effort scorer to prioritize rubric delta (how much did quality improve?) over activity metrics (how many edits?).

#### AI Coach Giving Direct Answers in Coach Mode
- **Symptom:** Student asks "write my thesis" and AI complies
- **Root cause:** System prompt doesn't enforce coaching behavior strongly enough
- **Fix:** Add strong guardrails to the system prompt: "You are a coach. Never write complete paragraphs for the student. Ask questions. Point to weaknesses. Suggest approaches, not answers."
- **Prevention:** Test the system prompt with adversarial inputs before demo. Include examples in the prompt.

#### Scoring Results Vary Between Runs
- **Symptom:** Same submission gets different suggested scores each time
- **Root cause:** LLM output is non-deterministic by default
- **Fix:** Set `temperature: 0` for scoring calls. Cache scoring results — don't re-score unless explicitly requested.
- **Prevention:** Always use `temperature: 0` for scoring. Store results on first generation and reuse.

---

### Performance

#### Next.js Build Time Too Long on Oracle ARM
- **Symptom:** `npm run build` takes 10+ minutes on the VM
- **Root cause:** ARM VM may have limited CPU burst capacity; Next.js build is CPU-intensive
- **Fix:** Build locally and rsync the `.next` folder, or increase VM OCPUs temporarily
- **Prevention:** Build locally and deploy the build artifact:
  ```bash
  npm run build
  rsync -avz .next/ opc@<IP>:/home/opc/knowl/.next/
  ssh opc@<IP> "cd /home/opc/knowl && pm2 restart knowl"
  ```

#### AI Coach Response Too Slow During Demo
- **Symptom:** 5-10 second wait for AI coach response, awkward during live demo
- **Root cause:** Claude API latency + network
- **Fix:** Pre-generate AI coach responses for the demo session and cache them. During demo, the API call happens but falls back to cached response if slow.
- **Prevention:** Seed the database with pre-made AiInteraction records for the demo session. Show those instead of making live API calls.

#### Large Seed Data Makes App Slow
- **Symptom:** Pages take seconds to load with lots of seed data
- **Root cause:** Fetching all records without pagination
- **Fix:** Add `take: 20` to Prisma queries. Add pagination to list endpoints.
- **Prevention:** Keep seed data minimal — just enough for the demo story (4 users, 2 assignments, 4 sessions).

---

## Log Entries

_Add new entries below as you encounter issues during development._

---

### [Template — copy this]
- **Date:**
- **Who:**
- **Symptom:**
- **Root cause:**
- **Fix:**
- **Prevention:**
