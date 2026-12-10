// Shared setup for the browser checks. Nothing here is machine-specific.
//   BASE_URL  address of a running app            (default http://localhost:5173, the `npm run dev` port)
//   CHROME_PATH  optional path to a Chromium/Chrome binary; when unset, the browser installed
//                with `npx playwright-core install chromium` is used
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const B = (process.env.BASE_URL ?? 'http://localhost:5173').replace(/\/$/, '');
export { chromium };

export const launch = (opts = {}) =>
  chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), ...opts });

// Screenshots and reports are written relative to the working directory; send them to tests/output (git-ignored).
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = path.join(ROOT, 'tests', 'output');
fs.mkdirSync(OUT, { recursive: true });
process.chdir(OUT);

// Every route of the application, used by the route-wide checks.
export const routes = [
  '/', '/login', '/apply', '/design-system',
  '/admin', '/admin/students', '/admin/students/s1', '/admin/teachers', '/admin/schedule', '/admin/levels', '/admin/applications', '/admin/exams', '/admin/reports', '/admin/settings', '/admin/nope',
  '/teacher', '/teacher/recitation', '/teacher/live', '/teacher/students', '/teacher/students/s1', '/teacher/attendance', '/teacher/grades', '/teacher/exams', '/teacher/messages', '/teacher/notes',
  '/student', '/student/assignments', '/student/live', '/student/map', '/student/grades', '/student/achievements', '/student/certificates', '/student/profile',
  '/parent', '/parent/progress', '/parent/attendance', '/parent/reports', '/parent/recommendations', '/parent/messages', '/parent/nope',
];
