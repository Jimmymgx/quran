# Al-Manara: backend integration readiness

Written for the developers who will build the backend. It describes what the web frontend does today, what it assumes, and what a server has to provide. **Nothing in this repository talks to a server.** All data is typed mock data held in memory (`src/data/store.ts`) and resets on reload.

Everything marked *proposal* is a suggestion for you to confirm with the product owner. Section 14 lists decisions that are not made yet.

## 1. Stack and structure

- Vite 5, React 18, TypeScript (strict), Tailwind 3, React Router 6, lucide-react. Web only, Arabic, right-to-left.
- `src/types/index.ts`: domain types.
- `src/data/mockData.ts`: seed data (demo "now" is fixed at Saturday 2026-12-05 17:35 in `src/data/demoDate.ts`).
- `src/data/store.ts`: the in-memory store and its **actions**. Each action is one future API call (section 6).
- `src/data/selectors.ts`, `parent.ts`, `student.ts`, `homework.ts`: pure derivations from the records (averages, attendance rate, streaks, weekly plan, homework suggestion). Decide per item whether the server computes it or the client keeps doing so (section 6).
- `src/data/quranMeta.ts` and `public/quran/*.json`: Quran metadata and text (section 12).
- Pages are grouped per portal in `src/pages/{admin,teacher,student,parent}`; the demo identities are constants in `mockData.ts` (`DEMO_TEACHER_ID` and so on) and the role switcher in the user menu.

## 2. Frontend routes

| Area | Routes |
|---|---|
| Public | `/` (single-page marketing site with sections `#about #levels #teachers #journey #method #resources #faq`), `/login`, `/apply`, `/design-system` (internal, remove or protect in production) |
| Admin | `/admin`, `/admin/students`, `/admin/students/:id`, `/admin/teachers`, `/admin/schedule`, `/admin/levels`, `/admin/applications`, `/admin/exams` (`?tab=`), `/admin/reports`, `/admin/settings` |
| Teacher | `/teacher`, `/teacher/recitation` (`?student=&halaqa=`), `/teacher/live`, `/teacher/students`, `/teacher/students/:id`, `/teacher/attendance`, `/teacher/grades`, `/teacher/exams`, `/teacher/notes`, `/teacher/messages` (`?student=`) |
| Student | `/student`, `/student/assignments`, `/student/live`, `/student/map`, `/student/grades`, `/student/achievements`, `/student/certificates`, `/student/profile` |
| Parent | `/parent`, `/parent/progress`, `/parent/attendance`, `/parent/reports`, `/parent/recommendations`, `/parent/messages` (child chosen with `?child=`) |

Unknown routes inside a portal show a not-found page; unknown top-level routes redirect to `/`. Today any visitor can open any portal: **route guards do not exist** and must be added together with authentication.

## 3. Roles and permissions (proposal)

Four roles. The Settings page already describes them in prose; this makes them testable.

| Role | Can read | Can write |
|---|---|---|
| Admin | Everything | Applications (schedule level test, accept into a halaqa, reject), students (move between halaqat), teachers (invite), halaqat (create, edit, cancel one session), exams (schedule, record score, retry, approve, promote), settings |
| Teacher | Only students assigned to them; their halaqat; messages of their students' parents | Recitation records, attendance for their halaqat, exam requests for their students, notes (private or parent-visible), messages, live-room controls |
| Student | Own records only: assignments, grades, map, achievements, certificates | Tick off own study-plan tasks; join the live room |
| Parent | Own children only (one account, several children); only teacher notes marked `forParent` | Messages to the child's current teacher; mark recommendations as tried; tick off tasks |

Rules the frontend already relies on, to be enforced by the server:

- A teacher must not read or write a student who is not assigned to them (the UI shows "this student is not among your students").
- Private teacher notes (`forParent: false`) must never be returned to parents or students.
- A score is only final once the administration approves it (exams); students and parents see "awaiting approval" before that.
- Accepting an applicant creates the student in the chosen halaqa; the halaqa decides section, level and teacher. Approving a promotion moves the student to a halaqa of the target level.
- Message contact blocking (section 10).

## 4. Domain entities

From `src/types/index.ts`, plus derived values.

| Entity | Fields (frontend today) | Notes |
|---|---|---|
| Level | id, name, objective, criteria | Five levels. Text is also hard-coded in `siteContent.ts` for the public site |
| Teacher | id, name, section, specialty, status `active\|invited`, email | Created by invitation only |
| Parent | id, name, childrenIds | Several children per account |
| Student | id, name, age, section, levelId, halaqaId, teacherId, parentId, joinedAt, totalJuz, avgGrade, gradeHistory[], attendanceRate, status | `avgGrade`, `gradeHistory`, `attendanceRate`, `status` are **derived** (section 6). "Never assessed" is `gradeHistory` empty, not `avgGrade === 0` (zero is a valid average) |
| Halaqa | id, title, teacherId, levelId, section, type `individual\|group`, days[] (0 = Saturday), startTime, endTime | Weekly recurrence; single sessions can be cancelled |
| Session (derived) | halaqaId + date | Status `scheduled\|live\|completed\|cancelled` is computed from the clock and cancellations |
| AttendanceRecord | studentId, halaqaId, date, status `present\|absent\|late\|excused` | |
| RecitationSession | id, studentId, teacherId, date, surah, fromAyah, toAyah, scores{memorization, tajweed, makharij, commitment}, total, tajweed[], errorNotes, homework passage | All four scores are mandatory; 0 is valid. Weights 50/25/15/10; total is their sum |
| TeacherNote | id, studentId, teacherId, date, text, forParent | |
| Message | id, studentId, teacherId, from `parent\|teacher`, text, date, time, read | One thread per student; always addressed to the student's *current* teacher |
| Exam | id, studentId, title, scope, status `requested\|scheduled\|graded\|approved`, date, score, requestedAt, targetLevelId | `targetLevelId` set means passing is a promotion |
| EnrollmentRequest | id, studentName, age, section, parentName, parentPhone, currentHifz, preferredSchedule, submittedAt, status, examDate | Public apply form collects more (email, tajweed level, expected level, days, time, type, notes) than this type stores. Decide the full application schema |
| Settings | capacity, passScore, notifyApplications, notifyExams | Capacity per group halaqa; pass score for promotion exams |
| Activity | id, kind, text, date | Admin overview feed |
| Room (live classroom) | currentId, passage, marks[], order[], hands[], sharing, hideText, teacherMuted, teacherCameraOff, mutedAll, ended | Simulated; see section 11 |
| Certificate (derived) | from an approved exam | No entity today; needs one (section 9) |
| Achievement (derived) | `src/data/student.ts` | Rules are in code; decide whether they become data |

## 5. Authentication and authorization

Frontend today: `/login` has role cards and pre-filled demo credentials, and navigates to the portal. The "forgot password" text says it is disabled. Required:

- Email and password login, sessions or tokens, logout, password reset by email, change password.
- Teacher accounts are created only by invitation (admin invites by email; the teacher sets a password). The invite form currently adds a teacher with status "invited" and sends nothing.
- Parent accounts are linked to one or more students; student accounts to one student. How these accounts are created is undecided (section 14).
- Role-based route guards in the frontend and **object-level authorization in every API** (teacher to own students, parent to own children, student to self).
- The role switcher in the user menu and the pre-filled credentials must be removed in production.
- Rate limiting and lockout on login; audit log for admin actions.

## 6. Mock-data services and the APIs they become

Every action below is in `src/data/store.ts`. Today it mutates memory; each needs an endpoint.

| Store action | Feature | Needs backend |
|---|---|---|
| `scheduleLevelTest` | Set a level-test date for an applicant | Yes, and notify the parent (the UI says no message is sent) |
| `acceptApplication` | Create the student in a halaqa | Yes. Also creates or links the parent account |
| `rejectApplication` | Reject | Yes, notify applicant |
| `moveStudent` | Transfer a student to another halaqa | Yes. Check section, capacity and teacher |
| `inviteTeacher` | Invite a teacher | Yes, send the email |
| `saveHalaqa`, `toggleSession` | Create, edit, cancel one session | Yes. Conflict detection (`overlaps` in `selectors.ts`) should also run on the server |
| `requestExam` / `withdrawExam` | Teacher requests or withdraws an exam | Yes |
| `scheduleExam`, `gradeExam`, `retryExam`, `approveExam` | Exam lifecycle and promotion | Yes. Approval and promotion must be one transaction |
| `logRecitation` | Save a recitation grade | Yes. See averaging rule below |
| `saveAttendance` | Save attendance for a session | Yes; recompute rates |
| `addNote`, `deleteNote` | Teacher notes | Yes |
| `sendMessage`, `markMessagesRead` | Parent and teacher messaging | Yes (section 10) |
| `toggleTask` | Student and parent tick a study-plan task or home recommendation | Yes (per user) |
| `selectChild` | Parent's active child | Frontend state only; the URL carries `?child=` |
| `updateRoom` | Live classroom state | Yes, real-time (section 11) |
| `saveSettings`, `reset` | Settings; demo reset | Settings yes; `reset` is demo-only, remove |

Rules currently computed in the client. Confirm each, then move it to the server or keep a shared definition:

- Weighted score: memorization 50, tajweed 25, makharij 15, commitment 10; total is the sum. Tiers: 90+ excellent, 80+ very good, 70+ good, below 70 needs repeat (`design-system/grade.ts`).
- Student average after a recitation: first recitation sets it; later ones move it by a quarter: `round((avg × 3 + total) / 4)`. This is a **demo formula**; the real rule is undecided.
- Student status: attendance below 70% is "absent"; average below 75 or attendance below 80% is "needs follow-up"; otherwise active (`statusOf`).
- Attendance rate: present or late over all records.
- Homework suggestion: repeat the passage when the total is below 70, otherwise continue with the same number of verses (`homework.ts`).
- Seats per halaqa and capacity; pass score for promotion approval.
- Memorization map assumes memorization starts at juz 30 and moves towards juz 1 (`student.ts`). Real data should record what each student has actually memorized.
- Weekly study plan, achievements and streaks are suggestions derived from the log.

## 7. Features and what they need

| Feature | Works in the browser on mock data | Needs backend |
|---|---|---|
| Public site, FAQ, level explorer | Yes (static content) | Optional CMS for articles, teachers, FAQ |
| Apply form | Validates four steps; **does not submit** | Receive and store applications; email; spam protection |
| Login | Navigates by chosen role | Everything (section 5) |
| Admin: applications, students, teachers, schedule, exams, levels calculator, reports, settings | Full flows on shared in-memory data, reset on reload | Persistence, authorization, notifications |
| Teacher: recitation log, attendance, grades, exams, notes, messages | Full flows | Persistence, authorization |
| Student and parent portals | Read-only views derived from the shared data; tasks, messages | Persistence, per-user data |
| Live classroom | Simulated stage and controls on one shared state; real Quran text | Meeting service and real-time sync (section 11) |
| CSV export (students, level report) | Generated in the browser from the data on screen | Server export for large data and audit |
| Print / save as PDF (monthly report, certificate, admin report) | Browser print dialog | Server-side PDF if required (section 9) |
| Notifications bell | Computed from the current data; read state kept for the browser session | Stored notifications, read state, email (section 8) |

## 8. Notifications

Frontend: a bell menu per role built from the data (new applications, exams awaiting action, unread messages, scheduled exams, new certificate, students needing follow-up, the student's latest grade and homework). Admin can switch two groups off in Settings. Nothing is delivered outside the page.

Needs: a notification store with per-user read state and deep links (the frontend already links to the relevant page), delivery channels (in-app first; email and possibly SMS/WhatsApp are undecided), per-user preferences, and events for: application received and decided, level test scheduled, exam requested/scheduled/graded/approved, certificate issued, new message, recitation graded and homework set, absence. The parent text on the schedule dialog says no message is sent; this must change once delivery exists.

## 9. Files, reports and certificates

- **Uploads:** none exist. Likely needs: user avatars, teacher profile photos (public site uses initials until approved photos exist), possible attachments on applications. Decide types, size limits, scanning and storage.
- **Images on the public site:** ten static WebP files in `public/images`, all illustrative. Replace with approved photography if real people are to be shown.
- **Reports:** the monthly parent report, the admin report and the level report are HTML pages printed through the browser. A server PDF is needed only if reports must be archived, signed or emailed.
- **Certificates:** a sample layout is shown after an exam is approved, labelled as a demo, with no number, signature or seal. Needs: certificate entity, numbering, issuing authority and signatory, verification (QR or URL), PDF generation, revocation. **Wording and approval of the certificate is a business decision.**

## 10. Messaging

Frontend: one thread per student between that student's parents and current teacher; unread counts; read receipts ("seen"); a teacher inbox grouped by student. The composer **blocks phone numbers, email addresses and links** with a regular expression (`MessageThread.tsx`) so contact details are not exchanged.

That check is for convenience only. The server must enforce it (and decide how, since false positives are likely with Arabic numerals and words), plus: authorization on threads, message length (frontend limit 600), retention, moderation or reporting, abuse handling, and delivery notifications. Real-time delivery (WebSocket or polling) is not built. Threads follow the student's current teacher, so a transfer needs a rule for old messages.

## 11. Live classroom and Zoom

The classroom (`/teacher/live`, `/student/live`) is **a simulation for design review**: tiles are initials, the microphone, camera, share and mute buttons only change on-screen state, and the page says it is a trial room. There is **no audio, video or meeting connection, and no Zoom integration.** Hand raising, reciter order, flagged verses, hide-text and "mute students" are shared between the teacher and student views through the same in-memory state.

If Zoom (or another provider) is chosen, the backend needs to:

- Create and manage meetings per halaqa session; store join and start URLs; decide Meeting SDK embed versus opening Zoom.
- Generate join tokens or signatures server-side (never in the browser); keep API credentials on the server.
- Map users to participants, handle waiting room, host and co-host (teacher), mute-all and per-student mute, hand raise events, and recording consent if recording is wanted.
- Provide real-time sync for the *shared Mushaf passage*, flagged verses, queue order and current reciter, independent of the video provider.
- Receive webhooks for session started, ended and attendance, and decide whether provider attendance feeds the attendance records.
- Handle minors' privacy, parental consent and recording retention (**legal decisions**).

The live-session status shown today (`live`, `scheduled`) is derived from the clock, not from the meeting service.

## 12. Quran data requirements

- **Text:** Tanzil Uthmani v1.1 is stored verbatim in `public/quran/{1..114}.json` (licence: CC BY 3.0, file `public/quran/LICENSE.txt`, which must be kept with the data and attributed). The text must not be edited. Keep the licence terms if the text moves to a database or API.
- **Metadata:** `src/data/quranMeta.ts` holds surah names, verse counts, juz boundaries and Madani Mushaf page boundaries, generated from Tanzil's metadata and not hand-edited. Page numbers are Madani Mushaf pages only. No line numbers or page layouts are generated. Three surah names use a different display spelling (78, 82, 84), noted in the file header.
- Validation (surah and verse ranges) runs in the browser through `isValidRange`; the server must validate the same ranges on every recitation and homework write.
- Decide whether the frontend keeps loading static JSON (simple, cacheable) or the API serves ranges; the static files are about 1.6 MB.
- Tajweed topics shown as chips are a fixed list in `mockData.ts`; decide whether they are managed content.

## 13. Database entities (proposal)

`users` (role, email, password hash, status), `students`, `parents` and `parent_students`, `teachers`, `levels`, `halaqat`, `halaqa_exceptions` (cancelled sessions), `enrollment_requests`, `attendance_records`, `recitation_sessions` (with the four scores, never a precomputed 100), `homework_assignments`, `teacher_notes`, `message_threads` and `messages`, `exams`, `exam_results`, `promotions`, `certificates`, `notifications` and `notification_preferences`, `study_plan_tasks` (ticks), `settings`, `audit_log`, `files`, plus meeting tables if Zoom is used. Use stable ids, store dates in UTC and display in the school's time zone. Keep derived values (averages, rates, status) as views or computed fields rather than editable columns.

## 14. Outstanding business decisions

1. How parent and student accounts are created and linked; whether students under a certain age log in at all.
2. The real average and "needs follow-up" rules (the current ones are demo values).
3. Exam rules: pass score per level, retake limits, who may grade, whether the approver may differ from the grader.
4. Certificate wording, signatory, numbering, verification, languages.
5. Notification channels and who is allowed to message whom, plus message retention and moderation.
6. Live provider (Zoom or other), recording policy, parental consent, and what happens when connection fails.
7. Scheduling rules: capacity per halaqa and level, time zone, holidays, make-up sessions, individual sessions.
8. Whether achievements, tajweed topics, levels and public content are managed in an admin screen.
9. Public content that is still placeholder: teacher profiles, articles, contact details, privacy policy and terms (the footer says they are added when approved). Do not publish invented contact details.
10. Data protection: handling of minors' data, retention, export and deletion on request, hosting region.
11. Which locale rules apply to phone numbers and the Hijri/Gregorian calendar in reports.
12. Whether the memorization map should track real memorized ranges (the demo assumes juz 30 first).

## 15. Business workflows and state transitions

Everything in this section is what the **frontend simulates today** (`src/data/store.ts`). It is the specification the backend has to replace, not production behaviour. Items marked *demo* are formulas chosen for the demo and need a business decision (section 14).

### 15.1 Recitation scoring

- Four criteria, each scored by the teacher as a whole number from 0 up to its weight: **memorization 0–50, tajweed 0–25, makharij 0–15, commitment 0–10**. The total is the plain sum (0–100). Weights and tiers live in `design-system/grade.ts`: 90+ excellent, 80+ very good, 70+ good, below 70 needs repeat.
- **No default value.** Every criterion starts *unassessed*. `0` is a valid, deliberate score and is stored as `0`, never as "missing". A save is rejected unless all four criteria have a value (the UI shows an Arabic message per missing criterion). The API must enforce the same: all four required, integer, within range; reject otherwise.
- A student counts as "assessed" when they have at least one recorded recitation (`isGraded` in `selectors.ts`). Do not use `average === 0` for that: a first recitation scored 0 is legitimate. Show "not assessed yet" when there is none.
- Student average after a recitation (*demo*): the first recitation sets it; later ones move it by a quarter, `round((avg × 3 + total) / 4)`.
- Homework suggestion (*demo*, `homework.ts`): total below 70 repeats the passage; otherwise continue with the same number of verses; a finished surah starts no automatic homework and the teacher must choose the passage. The suggestion is shown only after all four criteria are scored.

### 15.2 Enrollment and placement

`ApplicationStatus`: `new` → `exam_scheduled` → `accepted` | `rejected` (rejection is allowed from `new` and `exam_scheduled`).

1. The apply form collects parent, student, level interest and availability in four steps. **It does not submit anywhere today**; the end screen says the request was not sent.
2. Admin schedules a level test (`scheduleLevelTest`): status `exam_scheduled` plus a date. The UI states that no notification is sent.
3. Admin accepts into a halaqa (`acceptApplication`): only group halaqat of the applicant's section with a free seat are offered (`seats < settings.capacity`). The halaqa decides section, level and teacher. A student record is created with no recitations, attendance rate 100 (*demo* start value, there are no records yet), status `active`, and a new parent identity `p-<studentId>` (*demo*: the real system must find or create the parent account by email or phone, and link several children to one parent).
4. Admin rejects (`rejectApplication`): status `rejected`; notify the applicant.

Server rules: seat check and the write must be one transaction; the same applicant cannot be accepted twice.

### 15.3 Student transfers

`moveStudent(studentId, halaqaId)` changes `halaqaId`, `teacherId` and `levelId` together (a transfer inside a level or across levels). Constraints to enforce: same section, group halaqa, free seat. After a transfer, new messages go to the new teacher (`sendMessage` resolves the teacher at send time) and the old teacher loses access to the student. History (past recitations, attendance) keeps its original teacher and halaqa.

### 15.4 Exams and promotions

`ExamStatus`: `requested` → `scheduled` → `graded` → `approved`; a graded exam below the pass mark may go back to `requested` (`retryExam`, clears score and date). A teacher can withdraw a request (`withdrawExam` deletes it). Which statuses may be withdrawn is not restricted in the frontend; the server should only allow it before grading.

- Teacher requests an exam for a student with a scope; a level-promotion exam names a `targetLevelId`.
- Admin schedules (date), then records the score 0–100. **Pass mark** is `settings.passScore` (80 in the demo); a score at or above it is a pass.
- Admin approves a pass. For a promotion, approval requires choosing a halaqa of the target level (group, same section, free seat) and **moves the student in the same transaction** (`approveExam(id, halaqaId)`). Students and parents see the result only after approval ("awaiting approval" before).
- Certificates in the student portal are generated for approved results (print preview only today).

### 15.5 Attendance

- One record per student per halaqa session date: `present`, `absent`, `late` or `excused`. Saving a session replaces earlier marks of the same students for that halaqa and date (`saveAttendance`).
- **Attendance rate** (*demo*): present or late over all of the student's records. Excused counts against the rate in the demo; decide whether it should be excluded.
- **Student status** (*demo*, `statusOf`): attendance below 70% is `absent`; average below 75 or attendance below 80% is `needs_followup`; otherwise `active`. An unassessed student is judged on attendance alone.
- Only the halaqa's teacher records attendance; admins read.

### 15.6 Parent and child

One parent account can have several children (`Student.parentId`). The parent portal always shows one active child, chosen with `?child=<studentId>` (`selectChild`). The server must return only the authenticated parent's children and reject any other id. Parents see: progress, attendance, reports, recommendations, teacher notes marked `forParent`, and the message thread with the child's *current* teacher.

### 15.7 Halaqat and sessions

`HalaqaStatus`: `scheduled`, `live`, `completed`, `cancelled`. Admin creates or edits halaqat (`saveHalaqa`, which also updates teacher and level of its students) and cancels or restores single sessions (`toggleSession`). Conflict detection (same teacher or room overlapping) is in `selectors.ts` (`overlaps`) and must also run on the server. "Live now" is derived from the demo clock today; in production it comes from the schedule plus the real meeting state.

## 16. Required API endpoints (proposal)

Derived 1:1 from the store actions in section 6. REST-style names are only a suggestion.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `POST /auth/password-reset`, `GET /me` |
| Applications | `POST /applications` (public, rate-limited), `GET /applications`, `POST /applications/:id/level-test`, `POST /applications/:id/accept`, `POST /applications/:id/reject` |
| Students | `GET /students`, `GET /students/:id`, `POST /students/:id/transfer` |
| Teachers | `GET /teachers`, `POST /teachers/invite` |
| Halaqat | `GET /halaqat`, `POST /halaqat`, `PATCH /halaqat/:id`, `POST /halaqat/:id/sessions/:date/cancel`, `.../restore` |
| Recitations | `GET /students/:id/recitations`, `POST /recitations` (four scores required) |
| Attendance | `GET /halaqat/:id/attendance?date=`, `PUT /halaqat/:id/attendance/:date` |
| Exams | `GET /exams`, `POST /exams` (request), `DELETE /exams/:id` (withdraw), `POST /exams/:id/schedule`, `/grade`, `/retry`, `/approve` |
| Notes | `GET/POST /students/:id/notes`, `DELETE /notes/:id` |
| Messages | `GET /students/:id/messages`, `POST /students/:id/messages`, `POST /students/:id/messages/read` |
| Tasks | `PUT /tasks/:id/done` (per user) |
| Reports | `GET /reports/students.csv`, `/reports/levels`, `GET /students/:id/monthly-report` |
| Certificates | `GET /students/:id/certificates`, optional server PDF |
| Notifications | `GET /notifications`, `POST /notifications/:id/read` |
| Settings | `GET/PUT /settings` (capacity, pass mark, notification switches) |
| Live room | Meeting-service session create/join (section 11) plus a real-time channel for room state |
| Quran | Static files today (section 12); optional `GET /quran/surahs/:n` |

Every endpoint needs authorization against section 3 and input validation that repeats the frontend's limits.

## 17. Frontend mock-data architecture

- **Single store.** `src/data/store.ts` keeps one immutable state object built from `mockData.ts`, with `useStore(selector)` (`useSyncExternalStore`). Actions replace slices of state and append to an activity feed. Nothing is persisted; a reload returns the seed.
- **Pure derivations.** Averages, statuses, streaks, plans and recommendations come from `selectors.ts`, `student.ts`, `parent.ts`, `homework.ts`. When the server takes over a derivation, replace the selector with the API field; components read through selectors only, so the change stays in `src/data`.
- **Fixed clock.** All "today" logic uses `DEMO_TODAY` / `DEMO_TIME` (Saturday 2026-12-05 17:35) so the demo is stable. Replace with the real clock and time zone.
- **Demo identities.** Teacher `t1`, student `s1`, parent `p1` are constants; the role switcher in the user menu changes the portal without authentication.
- **Swapping in the API.** The usual migration is: keep the types, turn each store action into an async call, and keep the store as a cache (or replace it with a data-fetching layer). Components already use small action methods, so the page code should not need structural changes.

## 18. Frontend simulations versus production functionality

| Capability | In the frontend today | Production |
|---|---|---|
| Login | Role picker, no credentials | Real authentication |
| Apply form | Validates, does **not** send | Server intake, email, anti-spam |
| Every save/approve/transfer | Changes in-memory data; toasts say "demo change" where relevant | Server transaction, audit log |
| Messages | Stored in memory, regex blocks contact details on the client | Server storage, server-side blocking, moderation |
| Notifications | Computed from current data | Stored, delivered, emailed |
| Live classroom | Simulated stage, no audio/video, shared state only; real Quran text | Meeting service plus real-time sync (section 11). **No Zoom integration exists.** |
| Certificates and reports | Browser print / save as PDF | Server PDFs if official documents are required |
| Level-test scheduling, exam scheduling | Records a date | Calendar invitation, reminders |

## 19. Known limits of the frontend

- No persistence: refreshing resets all changes. Settings changes last for the session only (the UI says so).
- No authentication, authorization or route guards.
- No real-time features, no email or message delivery, no file upload.
- Tested in desktop Chrome with automated scripts, axe-core and screenshots at nine widths. Not tested in Firefox or Safari, with a screen reader, or on physical devices.
- `npm audit` reports a moderate advisory in the development server (esbuild via Vite 5). It affects local development only; upgrading Vite is a breaking change and was not done in this phase.
