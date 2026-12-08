# Schedora AI

Schedora AI is a Next.js/Prisma/MySQL academic timetable application with a separate Python OR-Tools CP-SAT worker. The implemented path covers institutional setup, four role workspaces, account creation, confirmed course enrollment, faculty availability, generation jobs, draft review, publication, and personalized published timetable views.

**Status:** This is a working-in-progress subset of [prompt.md](prompt.md), **not an institution-ready implementation**. The complete specification also calls for a full constraint model, multi-period labs, preferences, rescheduling, audit trails, imports/exports, automated integration tests, Docker, and more. The present solver supports **single-period (60-minute) sessions only** and enforces faculty/student/room occupancy, room type/capacity and faculty unavailability. Do not use it for scheduling sessions with additional requirements that it does not model.

## Setup

1. Install Node.js, MySQL, and Python (with OR-Tools-compatible wheels; Python 3.11/3.12 recommended). Set up a dedicated MySQL user and database.
2. Copy `.env.example` to `.env` if you do not already have one. Fill `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD`; the app and Prisma CLI will build the connection URL (including encoding special characters in your password). Existing `DATABASE_URL` configurations still work. Also set a random `AUTH_SECRET`, a separate random `AI_ENGINE_SECRET` of at least 24 characters, and `INITIAL_ADMIN_EMAIL`/`INITIAL_ADMIN_PASSWORD`. Keep `.env` private. Configure SMTP variables for password recovery.
3. `npm install --legacy-peer-deps --omit=optional --ignore-scripts --no-audit --no-fund` (Auth.js currently has conflicting *optional* Nodemailer peer ranges; this installation avoids npm resolving both ranges at once).
4. `npm run db:generate`
5. `npm run db:migrate` (creates the initial Prisma migration for an **empty** database; inspect the SQL before applying to existing data).
6. `npm run db:seed`
7. `npm run dev`
   If Next.js exits with `Bus error`, the locally installed native SWC compiler is incomplete. Use `npm run dev:wasm` while repairing the native package.
8. In another terminal: `cd ai-engine && python3 -m pip install -r requirements.txt && python3 -m app.worker` (the worker loads `AI_ENGINE_SECRET` and optional `APPLICATION_URL` from the project-root `.env` automatically).

In the admin workspace, create departments, programs, academic sessions, sections, subjects, faculty/student accounts, rooms, slots, credit rules and offerings. Set a program eligibility on electives. Core offerings automatically enroll students assigned to their section. Faculty can set availability; students request electives; HODs approve requests. Queue a generation job and wait for the worker; the admin can inspect the draft and publish it after a fresh scheduling-input check. Only the latest published version is shown to students/faculty/HODs.

## Verification

Run `npm run typecheck`, `npm run build`, `python3 -m pytest tests` from `ai-engine/`. Migration and database flows require a live MySQL instance. Prisma schema validation, client generation and TypeScript checks passed locally; Python scheduler tests: 4 passed. The production build stalled while downloading Next.js SWC; MySQL migrations and database workflows have not yet been verified.

## Architecture & relationships

```mermaid
erDiagram
  Institution ||--o{ Department : contains
  Institution ||--o{ AcademicSession : runs
  Institution ||--o{ User : employs
  Department ||--o{ Program : owns
  Program ||--o{ Section : organizes
  Section ||--o{ Student : contains
  User ||--o| Student : profile
  User ||--o| Faculty : profile
  Department ||--o{ Subject : offers
  Subject ||--o{ CourseOffering : instantiated_as
  AcademicSession ||--o{ CourseOffering : contains
  CourseOffering ||--o{ Enrollment : registrations
  Student ||--o{ Enrollment : selects
  Faculty ||--o{ FacultyAllocation : assigned
  CourseOffering ||--o{ FacultyAllocation : taught_by
  AcademicSession ||--o{ GenerationJob : requests
  GenerationJob ||--o| Timetable : yields
  Timetable ||--o{ TimetableEntry : has
  Room ||--o{ TimetableEntry : hosts
  TimeSlot ||--o{ TimetableEntry : occupies
```

All role checks in server actions and protected layouts resolve a fresh database user; JWTs also carry a session version for revocation. Internal worker endpoints use a separate bearer secret, conditional job claiming and independently validated result submissions. The Python worker talks only to Next.js; it does not access MySQL. MySQL is the sole primary database.

## GGI academic demonstration data

Run `DEMO_ACCOUNT_PASSWORD='a-strong-12-plus-char-password' npm run db:seed:academic` to load the idempotent Gulzar Group of Institutes demonstration dataset (12 departments, 12 programs, 5 sessions, 30 sections, 110 subjects, 21 rooms, 145 fictional students, 35 course offerings, 12 credit rules and 190 time slots including section-specific breaks). Add `--reset` to remove the previous demonstration records first; the primary administrator account is preserved. Demo logins use the password from `DEMO_ACCOUNT_PASSWORD`: `demo.admin`, `demo.hod.cse`, `demo.hod.mgmt`, `demo.hod.aiml`, `demo.faculty`, `DEMO-CSE-001`, `DEMO-CSE-002`, `DEMO-BBA-001`. Historical faculty names/room identifiers come from the GGI source data; all capacities, credit rules and elective selections are explicitly demonstration values. `GGI_TimeAI_College_Data.json` was not present in the workspace, so the equivalent CSV reference data was used.

## Timetable PDF export

Every timetable page offers Download PDF, Preview PDF, Print and Share PDF controls. The PDF is generated server-side from the published timetable in MySQL at `/api/timetable/export/pdf`, with role-scoped access: students receive their own classes, faculty their assigned classes, HODs their department, and admins any class, classroom, laboratory or department. Drafts can only be exported by administrators and are watermarked `DRAFT`. Institution name, address and logo can be set with `PDF_INSTITUTION_NAME`, `PDF_INSTITUTION_ADDRESS`, `PDF_LOGO_URL`, or through the institution's `address` and `logoUrl` fields.

## Known gaps

- No migration is checked in yet; `prisma migrate dev` needs a successful npm installation and a reachable empty database. **Do not apply a generated migration over a legacy database without a backup and review.**
- The CP-SAT model does not implement multiple-period events, room/faculty daily limits, institution calendar exclusions, locked entries, soft objectives, or repair scheduling.
- The schema and workflows implement only a subset of the tables/modules in the master prompt; HOD subject management, manual editor, comprehensive audit logs, approval notifications, department-specific eligible program sets, elective drop/change, rich analytics, Excel import/export, Docker and end-to-end tests remain outstanding.
- Account creation currently sets an admin-entered initial password; activation email and mandatory first-login password change are not implemented. Use secure out-of-band credential delivery.
- Rate limiting and production-level robustness/monitoring are not implemented. Do not deploy this subset to real institutional data.
