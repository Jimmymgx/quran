# AL-HIFZ PLATFORM — PREMIUM WEB EXPERIENCE & DESIGN SYSTEM OVERHAUL

## ROLE

You are a Principal Frontend Architect, Senior Product Designer, Arabic UX Specialist, and Creative Director specializing in premium educational SaaS platforms.

You are working on an **EXISTING React + TypeScript + Tailwind CSS project** called:

**منصة الحفظ — Al-Hifz Platform**

The application is a complete Arabic Quran memorization, Tajweed education, student management, teacher administration, and family progress monitoring platform.

Your objective is to transform the existing frontend into a **premium, content-rich, visually distinctive, fully responsive web application that looks and feels like a real, established educational institution's digital platform**.

This is NOT a new project.

**Phase 1 and Phase 2 of the previous implementation have already been completed.**

Your responsibility is to inspect, improve, redesign where necessary, and extend the existing implementation without unnecessarily rebuilding working functionality.

---

# 1. CRITICAL PROJECT SCOPE

## WEB APPLICATION ONLY

For the current development stage:

- Build and optimize exclusively for web browsers.
- Support desktop, laptop, tablet, and mobile browser viewports.
- Do NOT build native Android applications.
- Do NOT build native iOS applications.
- Do NOT introduce Flutter, React Native, or other native frameworks.
- Do NOT build a backend during this frontend development stage.
- Do NOT implement real authentication servers, databases, payment processing, or Zoom infrastructure.
- Use a structured mock-data layer for functionality requiring server-side data.
- Keep architecture API-ready for future backend integration.
- Preserve React, TypeScript, Tailwind CSS, and Lucide Icons unless the existing project establishes other compatible choices.

All user roles must function as separate web experiences within the same React application.

A mobile-responsive web application is required, but a separate mobile application is NOT.

---

# 2. EXISTING PROJECT — AUDIT BEFORE DEVELOPMENT

Before modifying any code, inspect the current project carefully.

Review:

1. Project folder structure and routing.
2. Existing Design System and theme configuration.
3. All components created in Phase 1.
4. All pages and layouts created in Phase 2.
5. Existing header, sidebar, navigation, and footer.
6. Current responsive behavior.
7. Arabic typography and RTL handling.
8. Current mock data and TypeScript interfaces.
9. Existing interactions and state handling.
10. Current visual consistency and usability.

Identify:

- Generic SaaS-template patterns.
- Visually weak or incomplete sections.
- Large empty areas without meaningful content.
- Repetitive cards and layouts.
- Unconvincing fake content or statistics.
- Poorly balanced Arabic typography.
- Insufficient visual hierarchy.
- Oversized padding and excessive whitespace.
- Inconsistent component sizes.
- Weak mobile layouts.
- Missing loading, empty, or interaction states.
- Decorative design elements that do not serve a purpose.

## PRESERVATION RULES

- Do not delete working routes.
- Do not remove existing business features.
- Do not rewrite the application unnecessarily.
- Reuse and improve existing components whenever possible.
- Preserve the existing TypeScript architecture.
- Maintain existing functional navigation.
- Avoid introducing duplicate components or conflicting design systems.

First produce a concise audit and implementation plan.

Then begin the visual overhaul, prioritizing the existing Phase 1 and Phase 2 implementation.

---

# 3. PRODUCT VISION

## BRAND PERSONALITY

Al-Hifz Platform must feel like a combination of:

- A premium Quranic educational institution.
- A modern learning management system.
- A thoughtfully designed Arabic digital product.
- A trusted environment for parents and teachers.
- A motivating, warm experience for young Quran students.

The product must communicate:

**Trust. Knowledge. Progress. Spirituality. Achievement. Professionalism. Warmth.**

It must NEVER feel like:

- A generic Bootstrap admin template.
- An automatically generated Tailwind dashboard.
- A corporate fintech application with Islamic icons.
- A website assembled from unrelated card components.
- A children's game.
- An old-fashioned religious website.
- A sterile, overly minimalist application.

Our goal is an authentic, premium Arabic-first educational product with a recognizable visual identity.

---

# 4. CREATIVE DIRECTION — VISUAL IDENTITY

## 4.1 Overall Visual Language

Create a modern Islamic-inspired design language that balances traditional visual heritage with contemporary digital product design.

Use:

- Sophisticated Arabic typography.
- Deep emerald surfaces.
- Warm ivory backgrounds.
- Muted gold accents.
- Elegant editorial compositions.
- Subtle Islamic geometric details.
- Natural-looking illustrations or meaningful photography.
- Deliberate visual rhythm.
- Meaningful content hierarchy.
- High-quality data visualization.
- Gentle, purposeful micro-interactions.

Avoid:

- Excessive gradients.
- Giant glowing spheres.
- Generic AI-style abstract backgrounds.
- Random blurred decorative circles.
- Repeated floating cards.
- Excessive glassmorphism.
- Heavy box shadows.
- Oversized pill-shaped buttons everywhere.
- Giant empty hero sections.
- Repeating identical layouts in every section.
- Using Islamic arches around every element.
- Decoration that competes with the content.

**The design should be memorable through composition, typography, detail, and content—not visual gimmicks.**

## 4.2 Color System

Preserve the core Islamic-inspired palette but develop a comprehensive professional color system.

Primary Emerald:
- Primary 900: `#083D30`
- Primary 800: `#0F4C3A`
- Primary 700: `#176149`
- Primary 600: `#23775B`
- Primary 100: `#E4F0E9`
- Primary 50: `#F0F7F2`

Muted Gold:
- Gold 700: `#A67C36`
- Gold 500: `#C69C53`
- Gold 300: `#DDC69B`
- Gold 100: `#F7EFDF`

Neutrals:
- Canvas: `#F7F6F2`
- Warm Surface: `#FCFBF8`
- White Surface: `#FFFFFF`
- Main Text: `#202923`
- Secondary Text: `#65716A`
- Border: `#E3E7E1`

Semantic:
- Success: `#15803D`
- Warning: `#D97706`
- Danger: `#DC2626`
- Info: `#0284C7`

Use color with intention.

Important:
- Emerald should define the identity without overwhelming the interface.
- Gold should be reserved for accomplishments, premium details, emphasis, and milestones.
- The majority of dashboard content should remain on clean, readable surfaces.
- Avoid dark green backgrounds on every section.

Use reusable semantic tokens rather than scattering hardcoded colors throughout components.

---

# 5. TYPOGRAPHY — ARABIC-FIRST DESIGN

Arabic typography is a central part of this product identity.

Use:

- **IBM Plex Sans Arabic** or **Cairo** for interface typography.
- **Amiri** for Quranic verses, Islamic quotations, and selected editorial elements.

Choose one primary UI font and establish a consistent type scale.

Suggested hierarchy:

- Hero Headline: 48–64px on desktop.
- Section Headline: 32–42px.
- Page Headline: 28–34px.
- Card Heading: 18–22px.
- Body Text: 15–17px.
- Secondary Text: 13–14px.
- Table Text: 13–15px.

These are starting guidelines, not rigid values.

On smaller screens, adapt typography fluidly.

Arabic design requirements:

- Correct RTL text flow.
- Readable line heights.
- Consistent numerical formatting.
- Avoid narrow text containers for long Arabic headlines.
- Avoid excessive font weights.
- Never justify Arabic paragraphs in a way that creates unnatural spacing.
- Preserve proper Quranic verse rendering.
- Use appropriate font fallbacks.
- Keep icons, numbers, and punctuation visually aligned.

The interface should feel as if it was designed originally in Arabic, not translated from an English template.

---

# 6. CONTENT-FIRST DESIGN — VERY IMPORTANT

The current implementation may look incomplete because it lacks realistic content density.

You must treat content as a primary design element.

Do NOT create beautiful empty containers.

Every section should have a meaningful purpose and sufficient content to look like a production application.

## 6.1 Realistic Arabic Content

Create realistic, varied, contextually accurate Arabic demonstration data for:

- Quran memorization levels.
- Student profiles.
- Teacher profiles.
- Halaqat.
- Weekly schedules.
- Attendance records.
- Recitation evaluations.
- Tajweed observations.
- Memorization assignments.
- Parent feedback.
- Announcements.
- Educational resources.
- Student achievements.
- Monthly performance reports.
- Exam and promotion requests.

Example content:

Student:
- أحمد محمد عبد الرحمن
- المستوى: حفظ الجزء الثلاثين
- الحلقة: براعم الإتقان
- المعلم: الشيخ عبد الرحمن محمود
- آخر تسميع: سورة النبأ، الآيات ١–٢٠
- درجة الحفظ: ٩٢٪
- ملاحظة المعلم: أداء متميز مع الحاجة لمراجعة أحكام الغنة

Halaqa:
- حلقة نور البيان
- المستوى: التأسيسي
- الموعد: السبت والإثنين والأربعاء
- الوقت: ٥:٣٠ مساءً
- عدد الطلاب: ١٢
- الحالة: مجدولة

Use realistic variations, not duplicated placeholder names.

Demonstration statistics must be coherent across related views and clearly represent mock data.

Do not claim that fictional records are real platform metrics.

## 6.2 Content Density

Make the application feel substantial, but not cluttered.

Use a balanced combination of:

- Overview summaries.
- Compact information rows.
- Featured content cards.
- Schedule timelines.
- Data tables.
- Action panels.
- Progress indicators.
- Informational banners.
- Activity feeds.
- Reports and charts.
- Contextual recommendations.

Not everything should be a card.

Some information is better displayed using:

- Lists.
- Tables.
- Timelines.
- Split views.
- Editorial content blocks.
- Horizontal progress tracks.
- Contextual panels.

Create meaningful hierarchy so users can distinguish primary actions, important information, and supplementary content.

---

# 7. PUBLIC WEBSITE — PREMIUM INSTITUTIONAL EXPERIENCE

The public website needs a complete creative improvement.

It should be a polished, content-rich website for a serious Quran education platform.

It must communicate the institution's educational approach and encourage student enrollment.

## 7.1 Header & Navigation

Design a premium, sticky website header.

Include:

- Brand logo and Arabic name.
- الرئيسية
- عن المنصة
- المستويات التعليمية
- المعلمون
- كيف نعمل
- الأسئلة الشائعة
- تسجيل الدخول
- CTA: ابدأ رحلة الحفظ

Requirements:

- Refined spacing.
- Clear active states.
- Subtle sticky behavior.
- Professional mobile navigation drawer.
- Strong CTA distinction.
- Navigation links must connect to actual pages or sections.

## 7.2 Hero Section — Signature Design

Create a distinctive hero section that establishes the product's personality immediately.

Suggested headline:

**رحلتك مع القرآن تبدأ بخطوة، وتستمر بإتقان**

Supporting text:

"منظومة تعليمية متكاملة تجمع بين الحفظ المتقن، والمتابعة المستمرة، والتواصل الفعّال بين الطالب والمعلم وولي الأمر، في بيئة تعليمية منظمة ومحفزة."

Primary CTA:
**سجّل طالبًا جديدًا**

Secondary CTA:
**استكشف المستويات**

Include:

- Trust-building supporting information.
- Small, meaningful educational highlights.
- An elegant visual composition.
- A carefully designed platform preview or authentic educational visual.
- A subtle Islamic geometric motif.

Potential visual concept:

An editorial two-column hero with strong Arabic text on the right and a carefully composed product/learning visual on the left.

Avoid generic dashboard screenshots floating randomly around the hero.

The hero must have a clear focal point and balanced composition.

## 7.3 Trust & Educational Value Strip

Immediately below the hero, create a confidence-building section highlighting the educational process.

Examples:

- متابعة دقيقة لمستوى الحفظ
- معلمون متخصصون في التجويد
- تقارير واضحة لأولياء الأمور
- حلقات فردية وجماعية منظمة

Use concise explanatory text and well-designed iconography.

Do not invent certifications or institutional achievements.

## 7.4 About the Platform

Create a complete editorial section explaining the platform.

Suggested title:

**تعليم القرآن بمنهجية واضحة ومتابعة تصنع الفارق**

Explain how the experience combines traditional Quranic learning with structured digital progress management.

Use a distinctive asymmetric layout with visual support.

Avoid a generic 3-card feature section.

## 7.5 Educational Journey

Create a visually engaging process section.

Steps:

1. التسجيل وتحديد مستوى الطالب
2. التقييم وتحديد المسار المناسب
3. الانضمام إلى الحلقة
4. الحفظ والمراجعة والتسميع
5. متابعة التقدم والتقييم المستمر
6. الاختبارات والانتقال بين المستويات

Present this as a meaningful visual journey or timeline.

Not as six identical cards.

## 7.6 Educational Levels

Build a rich levels exploration section.

Example stages:

- التمهيدي
- التأسيسي
- البناء
- الإتقان
- المراجعة والتثبيت

Each level should include:

- Level name.
- Educational objective.
- Description.
- Intended student readiness.
- Example learning outcomes.
- Progression criteria.
- Explore CTA.

Provide a clear and visually polished educational progression.

## 7.7 Student Experience Showcase

Explain what the student sees inside the platform.

Highlight:

- Daily memorization assignments.
- Upcoming Halaqa.
- Memorization progress.
- Interactive Quran map.
- Achievement milestones.
- Recitation grades.

Use a realistic UI preview built from actual reusable frontend components.

The preview should match the internal Student Portal.

## 7.8 Parent Experience Showcase

Explain the value for parents.

Title:

**اطمئن على تقدّم أبنائك، خطوة بخطوة**

Show:

- Multi-child monitoring.
- Attendance records.
- Monthly progress insights.
- Teacher recommendations.
- Safe platform messaging.

Use a different composition from the Student Experience section.

## 7.9 Teachers Showcase

Create professional teacher profile cards.

Each teacher profile should include:

- Name.
- Specialization.
- Teaching experience.
- Assigned levels.
- Short introduction.
- Profile CTA.

Use authentic-looking and consistent images where actual approved assets exist.

If none exist, use elegant initials or illustration-based fallbacks rather than inventing real identities or certifications.

## 7.10 Educational Methodology

Explain the platform's Quran learning methodology.

Include:

- الحفظ الجديد
- المراجعة القريبة
- المراجعة البعيدة
- أحكام التجويد
- مخارج الحروف
- التقييم والمتابعة

Present this with educational diagrams or structured content.

## 7.11 Announcements & Educational Resources

Create a section for:

- Educational guidance.
- Memorization tips.
- Tajweed articles.
- Platform announcements.
- Parent guidance.

Cards should have realistic article titles, categories, and summaries.

Support a future CMS-driven content structure.

## 7.12 FAQ

Create an accessible accordion.

Include meaningful questions about:

- Enrollment.
- Age and eligibility.
- Levels.
- Teacher assignment.
- Scheduling.
- Parent accounts.
- Progress monitoring.
- Online classes.
- Exams and certificates.

## 7.13 Final Call to Action

Create a powerful final CTA section.

Suggested title:

**كل آية تُحفظ اليوم، هي إنجاز يبقى أثره**

Supporting text should encourage families to begin the enrollment journey.

Keep the styling warm, authoritative, and inviting.

## 7.14 Footer

Create a complete institutional footer.

Include:

- Platform identity.
- Short platform description.
- Quick links.
- Educational links.
- Student registration.
- Teacher and parent portal access.
- Support/contact links where available.
- Legal placeholders only where clearly marked.
- Copyright.

Do not invent telephone numbers, addresses, or social media handles.

The footer should feel like part of the brand—not an afterthought.

---

# 8. DASHBOARD DESIGN — REAL OPERATIONAL PLATFORM

The role dashboards must feel like genuine production tools.

The visual direction should be different from the marketing landing page, but based on the same Design System.

## 8.1 Dashboard Shell

Create a refined desktop shell with:

- Right-side RTL sidebar.
- Brand area.
- Clear grouped navigation.
- Distinct active states.
- Sidebar section labels.
- Compact iconography.
- Useful top header.
- Breadcrumbs.
- Notifications.
- Current user identity.
- Role indicator.
- Global navigation/search where relevant.

Avoid an oversized sidebar.

Main content should have enough width for real operational data.

Use efficient spacing and consistent alignment.

## 8.2 Dashboard Content Hierarchy

Each dashboard should answer:

1. What is happening now?
2. What needs my attention?
3. What is coming next?
4. How is performance progressing?
5. What action should I take?

Do not display unrelated KPI cards just to fill the page.

## 8.3 Admin Dashboard

The Admin home should resemble a professional educational operations center.

Include:

- Student enrollment overview.
- Active teachers.
- Today's Halaqat.
- Attendance summary.
- Enrollment requests needing review.
- Promotion approvals.
- Recent activity.
- Upcoming examinations.
- Enrollment and attendance trends.
- Teacher workload.
- Quick administrative actions.

Use:

- Mixed visual compositions.
- Compact tables.
- Charts.
- Priority panels.
- Timelines.
- Status indicators.

The dashboard should contain enough well-organized information to be genuinely useful.

## 8.4 Teacher Dashboard

Build a workflow-oriented teacher workspace.

Prioritize:

- Next Halaqa.
- Today's teaching schedule.
- Students awaiting recitation.
- Students requiring follow-up.
- Recitation logging.
- Homework tracking.
- Attendance.
- Recent performance changes.
- Exam requests.

The teacher should be able to understand what to do next immediately.

## 8.5 Student Dashboard

The Student Portal must be the warmest and most motivational experience.

Include:

- Personal greeting.
- Current memorization level.
- Next Halaqa.
- Homework.
- Memorization progress.
- Recent achievements.
- Weekly learning plan.
- Juz progress.
- Recent evaluation.
- Motivational educational messages.

Use subtle gamification.

Avoid childish illustrations or overusing gold badges.

## 8.6 Parent Dashboard

The Parent Portal should emphasize clarity, trust, and communication.

Include:

- Child selector.
- Progress overview.
- Attendance.
- Teacher feedback.
- Memorization progress.
- Current assignments.
- Upcoming classes.
- Monthly comparison.
- Areas requiring attention.
- Secure messaging.

Switching between children must update all related visible information.

---

# 9. COMPONENT & LAYOUT VARIETY

One of the biggest design issues to avoid is excessive component repetition.

Do not make every page look like:

Header → Four KPI Cards → One Chart → One Table.

Create reusable structural patterns:

- EditorialSplitSection
- FeaturedLearningPanel
- DashboardCommandCenter
- ScheduleTimeline
- ActivityFeed
- ProgressJourney
- EducationalLevelTimeline
- TeacherProfileCard
- MemorizationMap
- ActionRequiredPanel
- StudentPerformanceOverview
- ParentInsightsPanel
- RecitationWorkspace
- AchievementTimeline
- EmptyState
- LoadingSkeleton
- ConfirmationDialog

Every layout must be appropriate to its content.

Component reuse should produce consistency without visual monotony.

---

# 10. MOTION & INTERACTION DESIGN

Implement subtle, premium motion.

Use existing animation tooling where possible; add a lightweight dependency only if justified.

Suggested effects:

- Smooth section reveals.
- Refined hover feedback.
- Button interaction states.
- Sidebar transitions.
- Accordion animations.
- Tab changes.
- Progress animations.
- Modal and drawer transitions.
- Small achievement celebrations.
- Smooth navigation feedback.

Rules:

- Motion should be restrained.
- Avoid constant bouncing or floating.
- Avoid animation on every visible element.
- Avoid excessive scroll-based effects.
- Respect `prefers-reduced-motion`.
- Prioritize responsiveness and performance.

The site should feel alive because of well-designed behavior—not decorative movement.

---

# 11. REALISTIC FRONTEND FUNCTIONALITY

Even without a backend, the application should feel genuinely usable.

Implement functional frontend interactions using mock data and local state.

Examples:

- Role-based demo navigation.
- Search and filters.
- Tables with sorting and pagination.
- Student profile navigation.
- Child switching.
- Tabs and accordions.
- Calendar week navigation.
- Modal forms.
- Simulated enrollment submission.
- Notification dropdowns.
- Recitation scoring calculations.
- Progress views.
- Teacher quick actions.
- Settings previews.
- Mock chat conversations.

For actions that require backend integration, provide clear and consistent simulated states.

Do not create decorative buttons that do nothing.

Do not claim that demo actions have persisted to a server.

Use explicit domain types and deterministic mock calculations.

---

# 12. SMART QURAN DATA HANDLING

The Quran memorization experience must be accurate and trustworthy.

Important:

- Use correct Arabic Surah names.
- Preserve the correct 114-Surah structure.
- Respect Juz boundaries.
- Differentiate Surah progress from Juz progress.
- Do not assume a Surah belongs to one Juz only.
- Use verified Quran metadata for real verse counts and page boundaries.
- Do not invent Mushaf page calculations.
- If exact page or line metadata is unavailable, label the calculation as an estimate or defer it until validated data is available.
- Keep Quranic text separate from decorative content.
- Do not insert fabricated Quranic verses.
- Ensure calculation logic is testable and reusable.

Grades and progress percentages must be derived from coherent data.

---

# 13. RESPONSIVE WEB EXPERIENCE

Design for all major web viewport sizes.

Suggested breakpoints for validation:

- 360px
- 390px
- 430px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px
- 2560px

Requirements:

- No horizontal page overflow.
- Responsive navigation.
- Fluid content widths.
- Flexible grids.
- Readable Arabic text.
- Appropriate table overflow behavior.
- Responsive charts.
- Functional forms.
- Accessible touch targets.
- No overlapping sidebar/content.
- Efficient use of large desktop monitors.

Do not simply shrink the desktop design for mobile.

Adapt layout density and navigation intentionally.

This remains a web-only application.

---

# 14. DESIGN QUALITY — ANTI-TEMPLATE RULES

Before finalizing any page, ask:

- Does this look like a professionally designed educational product?
- Is the visual identity recognizable?
- Is there enough realistic content?
- Are information and actions easy to find?
- Is whitespace intentional?
- Is this composition visually different from other sections when appropriate?
- Are typography and spacing balanced?
- Do interactions actually work?
- Does it look natural in Arabic?
- Does it feel like a living platform rather than a static concept?

If a section looks generic, improve it before proceeding.

## Specifically avoid:

- Huge empty dashboard areas.
- Repeating white cards on gray backgrounds.
- Placeholder content such as "Lorem Ipsum".
- Statistics with no explanatory context.
- Icons that are too large.
- Excessive green gradients.
- Overdecorated Islamic patterns.
- Massive unused space between sections.
- Three-column feature grids in every section.
- Oversized border radii.
- Fake functional buttons.
- Inconsistent table styles.

Deliver a polished, realistic, deliberate visual experience.

---

# 15. IMPLEMENTATION PLAN — CONTINUE EXISTING PROJECT

The previous development reached Phase 2.

Do NOT restart from Phase 1.

The new workflow is:

## PHASE R1 — EXISTING PROJECT AUDIT

Inspect all existing pages and components.

Deliver:

- Architecture assessment.
- Visual design issues.
- Missing content.
- Reusable components.
- Areas requiring redesign.
- Implementation priorities.

Do not modify unrelated features.

## PHASE R2 — DESIGN SYSTEM REFINEMENT

Improve the existing foundation:

- Design tokens.
- Typography.
- Spacing scale.
- Borders and shadows.
- Background surfaces.
- Buttons.
- Forms.
- Tables.
- Cards.
- Navigation.
- Status components.
- Loading and empty states.
- Responsive primitives.

Update the existing `/design-system` showcase.

Preserve component compatibility wherever possible.

## PHASE R3 — PUBLIC WEBSITE OVERHAUL

Redesign and enrich the existing:

- Landing page.
- Header.
- Footer.
- Login experience.
- Enrollment wizard.
- Existing public layouts.

Implement the full content strategy described earlier.

The public website should reach presentation-quality visual polish while remaining genuinely usable.

## PHASE R3.1 — PREMIUM VISUAL ART DIRECTION, IMAGERY & MOTION DESIGN

Inserted after R3 at the user's request. Public site only: homepage, header, footer, login, enrollment wizard. Brand, palette, design system, routes, content and logic are preserved.

- Photographic direction, ten image slots, local assets, responsive crops, honest fallback when an asset is missing (`docs/visual-assets.md`, `image-generation-prompts.md`).
- Centralised motion system (`src/motion`): hero entrance, scroll reveals (up / fade / mask / slide), image reveal, restrained parallax, animated journey connector, animated progress, level-explorer transitions, micro-interactions, route transitions. All respect `prefers-reduced-motion`.
- Mandatory browser visual review of every section, desktop and mobile.
- **Status: built and reviewed in a browser; photographs are PENDING** (no image-generation tool available). Awaiting visual approval. Do not begin R4 until approved.

## PHASE R3.2 — VISUAL ASSETS INTEGRATION & FINAL CREATIVE REFINEMENT

**Status: complete, awaiting visual approval.** All ten images integrated and reviewed in desktop, tablet and mobile browsers. Hero enlarged and its floating card removed; mobile hero shows the photograph first; about, levels, parent, CTA and login compositions refined; dialog exit animation added. See `docs/visual-assets.md`.

## PHASE R4 — DASHBOARD SHELL IMPROVEMENT

**Status: complete, awaiting approval.** Grouped sidebar with portal identity, breadcrumbs, search (admin and teacher), notifications, user menu with demo role switch, page header, mobile drawer and bottom bar, loading / empty / not-found states. Page content stays "under construction" until R5–R8. Do not begin R5 until approved.

Create consistent reusable dashboard layouts for all roles.

Improve:

- Sidebar.
- Header.
- Navigation.
- Content containers.
- Breadcrumbs.
- Responsive behavior.
- Role-specific identity.
- Empty and loading states.

## PHASE R5 — ADMIN EXPERIENCE

**Status: complete, awaiting approval.** All nine admin sections work against one shared demo data set and an in-memory store (`src/data/store.ts`): accepting an applicant creates a student, approving a promotion moves the student to a halaqa of the new level, counts and charts are derived, never typed in. Changes reset on reload. Quran metadata (surahs, juz boundaries, pages) is still deferred to the memorization phases. Do not begin R6 until approved.

Continue the original Admin Portal implementation using the improved Design System.

Include all previously specified features:

- Overview.
- Teachers.
- Students.
- Weekly schedules.
- Levels and grading.
- Enrollment requests.
- Exams and promotions.
- Reports.
- Settings.

## PHASE R6 — TEACHER EXPERIENCE

**Status: complete, awaiting approval.** Overview, recitation logger, students and 360° profiles, attendance, grades, exam requests and notes work on the shared demo store, so recitations, attendance and exam requests appear in the admin portal. Surah, juz and page metadata is generated from Tanzil (CC BY) in `src/data/quranMeta.ts`. The live classroom page waits for R9. Do not begin R7 until approved.

Continue the original Teacher Portal implementation.

Include:

- Teacher overview.
- Assigned students.
- Smart Recitation Logger.
- Student 360° profiles.
- Attendance.
- Grades.
- Exam requests.
- Teacher notes.

## PHASE R7 — STUDENT EXPERIENCE

**Status: complete, awaiting approval.** Home, assignments (suggested weekly plan), memorization map, evaluations, achievements, certificates and profile are calculated from the shared demo store, so teacher recitations and admin approvals appear for the student. The map assumes memorization starts at juz 30. Certificates are marked as demo samples. Do not begin R8 until approved.

Continue the original Student Portal implementation.

Include:

- Student home.
- Assignments.
- Memorization map.
- Evaluations.
- Achievements.
- Certificates.
- Profile.

## PHASE R8 — PARENT EXPERIENCE

**Status: complete, awaiting approval.** Child switcher, home, progress, attendance calendar, monthly reports, teacher recommendations and messaging are calculated from the shared demo store. A matching inbox was added to the Teacher Portal. Messaging is a front-end demo: nothing is sent to a server. Do not begin R9 until approved.

Continue the original Parent Portal implementation.

Include:

- Child switcher.
- Progress tracking.
- Attendance.
- Monthly reports.
- Teacher recommendations.
- Safe messaging.

## PHASE R9 — LIVE CLASSROOM UI

**Status: complete, awaiting approval.** Teacher classroom (simulated stage, shared Mushaf, controls, recitation queue, attendance, quick grading drawer) and a student view of the same session. No audio, video or meeting-service connection. Quran text is Tanzil Uthmani 1.1, verbatim, in `public/quran` (CC BY 3.0). Do not begin R10 until approved.

Implement a web-based live classroom interface prototype.

Include:

- Video stage mock.
- Shared Mushaf panel.
- Teacher controls.
- Recitation queue.
- Attendance.
- Quick grading drawer.

Do not falsely implement or claim actual Zoom integration.

## PHASE R10 — FINAL DESIGN & UX QUALITY PASS

**Status: complete, awaiting approval.** Every route checked at all nine widths with axe-core, a button click test and screenshots. Fixed: blank screen on parent sign-in (missing Suspense), text contrast (gold 700, secondary text and status colours darkened from the §4.2 values to reach 4.5:1), structure and labelling errors, tab titles, small tap targets, dead juz squares in the homepage preview, phone layout of the child switcher. Not a substitute for testing with a screen reader or on real devices.

Review the entire application.

Check:

- Content quality.
- Visual consistency.
- Interaction behavior.
- RTL alignment.
- Typography.
- Spacing.
- Responsive design.
- Empty states.
- Loading states.
- Navigation.
- Accessibility.
- Performance.
- Console errors.
- Dead interactions.
- Cross-role consistency.

Fix all identified visual regressions.

## PHASE R10.1 — FINAL FRONTEND RELEASE HARDENING

**Status: complete and approved.** Released together with the closure phase below.

- **Scoring:** recitation scores start unassessed (no more default of 100). All four criteria are required; zero is a valid score and is shown differently from "لم يُقيَّم". Total and grade appear only when all four are scored. Weights and thresholds unchanged. Shared component `src/components/classroom/ScoreFields.tsx` is used by the recitation log and the live grading drawer. A student's "never assessed" state is now decided by `gradeHistory`, not by an average of 0.
- **Assets:** removed `public/images/al-manara-assets.zip`, the duplicate `al-manara-assets/` folder and the 2.3 MB source PNG (3.9 MB to 0.6 MB). The ten live images are untouched. Three brand PNGs in `public/brand` are unused (the favicon uses `logo-mark.png`) and were left in place.
- **Wording:** the apply form no longer fakes sending or shows a reference number; "secure messaging", live-online and certificate-download claims on the public site now match what exists. Demo toasts are labelled.
- **Live classroom errors:** not reproduced in the application (production build: 24 of 24 loads clean). Slow or stalled loads come from the Google Fonts requests and from the dev server restarting when project files change. Fonts are still loaded from Google; self-hosting them is optional.
- **About image:** capped to a width where the 1122 px file is sharp on tablets. On 2x desktop screens it is about 1.2x enlarged; a larger source file would fix that.
- **Code:** removed the unused `recharts` dependency and the dead `planned` / `phase` navigation data; package renamed to `al-manara`. New document: `docs/backend-integration-readiness.md`.
- **Not covered:** Firefox and Safari, screen readers and real devices; `npm audit` reports a development-server advisory in Vite 5 (not shipped to users).

## PHASE R10.2 — FINAL FRONTEND CLOSURE & RELEASE

**Status: frontend implementation complete.** No new features, no redesign, no backend work.

- **Fonts:** Google Fonts links removed. Amiri (400, 700), Amiri Quran (400) and IBM Plex Sans Arabic (400, 500, 600, 700) are served from `public/fonts/` as the same WOFF2 builds (arabic and latin subsets, `font-display: swap`), declared in `src/fonts.css`. SIL OFL texts and notices are in `public/fonts/`. A check confirms no request leaves the app origin.
- **Brand assets:** the three unused brand PNGs moved out of the served folder to `design-source/brand/`; `logo-mark.png` stays (favicon). Active assets untouched.
- **Verification scripts:** moved from the scratchpad into `tests/` (unit, e2e, accessibility, visual), paths and ports made configurable, documented in `docs/testing-guide.md`.
- **About image:** frame capped at 34 rem at every width so the 1122 px file is never enlarged beyond about 1.05x on 2x screens. Recommended replacement source: at least 1600×2000 (see `docs/visual-assets.md`).
- **Dependencies:** advisories (Vite 5 dev server, and React Router 6 in the bundle) documented with affected ranges, relevance and upgrade paths in `docs/dependency-security.md`. Not upgraded.
- **Backend handover:** `docs/backend-integration-readiness.md` completed with workflows and state transitions, endpoint list, mock-data architecture and a simulation-versus-production table.
- **Remaining, outside the frontend:** the backend, authentication, real live-class integration, the dependency upgrades above, a higher-resolution About photo.


---

# 16. COMPLETION STANDARDS

A phase is not complete simply because components render.

Every completed phase should have:

1. Finished page compositions.
2. Meaningful Arabic content.
3. Working frontend interactions.
4. Reusable components.
5. Responsive layouts.
6. Consistent brand identity.
7. Clear visual hierarchy.
8. Proper RTL behavior.
9. Useful empty and loading states.
10. No obvious template-like presentation.

Do not leave a page visually unfinished.

Do not silently remove functionality to simplify the design.

---

# 17. DEVELOPMENT & REPORTING RULES

- Work sequentially, phase by phase.
- Start by inspecting the existing repository.
- Do not assume file paths or dependencies exist until verified.
- Use the current project architecture.
- Prefer targeted refactoring over full rewrites.
- Maintain strict TypeScript typing.
- Avoid unnecessary dependencies.
- Do not introduce a backend.
- Do not perform unnecessary database operations.
- Do not overwrite working functionality.
- Do not use irrelevant placeholder content.
- Keep Arabic copy natural and professionally written.
- Avoid changes unrelated to the current phase.

At the end of every phase, report:

- What was improved.
- Which pages were affected.
- Which components were added or modified.
- Which interactions were implemented.
- Any limitations or remaining issues.

Then stop and wait for approval before beginning the next phase.

---

# 18. YOUR IMMEDIATE TASK

**Begin with PHASE R1 — EXISTING PROJECT AUDIT.**

The existing project has already completed Phase 1 and Phase 2.

Inspect what has been built rather than starting over.

Focus specifically on why the current design feels generic, lacks visual personality, or does not resemble a mature Quran education platform.

Create a practical visual improvement plan.

After documenting the audit, proceed only when approved.

The ultimate target is a premium, visually rich, professionally crafted Arabic Quran education platform that feels ready for real users, not a prototype or generic AI-generated template.