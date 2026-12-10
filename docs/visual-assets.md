# Al-Manara visual assets

All images are **local** files under `public/images/` and are rendered through `src/components/public/Photo.tsx`.
If a file is missing, `Photo` shows a quiet brand panel (cream or emerald lattice with the logo mark) instead of a broken image. No remote URLs and no stock photos are used.

**Status: all ten images are integrated.** They were supplied to the project; none were produced by the build.

Export rules for every file: WebP, quality ≈ 78, sRGB, no embedded text, no logos, no watermarks. For hero, about, parent and halaqat also export `-800.webp` and `-1280.webp` siblings if you want `srcset` (pass `widths={[800,1280]}` to the `Photo`). Master width goes in `width`/`height` to reserve layout space.

All people in generated images are **illustrative** and must never be presented as real teachers or students.

| # | File | Section | Master size | Crops | Status | Alt text (Arabic, already in code) |
|---|------|---------|-------------|-------|--------|------|
| 01 | `home/hero.webp` | Hero (mihrab arch, with hadith caption over a bottom scrim) | 1600×2000 | 4:5 portrait, arch crop; keep subject centre-right, bottom 30% calm | integrated, reviewed | طالب يتلو القرآن الكريم من مصحف موضوع على حامل خشبي في قاعة دراسية دافئة الإضاءة |
| 02 | `home/about.webp` | About | 1122×1402 | 4:5 mobile and desktop, 1:1 tablet | integrated, reviewed | معلّم يصحّح تلاوة طالب بهدوء أمام مصحف مفتوح في بيئة تعليمية دافئة |
| 03 | `home/programs.webp` | Levels explorer (desktop only) | 1280×800 | 16:10 | integrated, reviewed | طالب صغير منهمك في مراجعة محفوظه من المصحف في ركن هادئ |
| 04 | `home/halaqat.webp` | Halaqat and teachers | 1600×1200 | 16:10 mobile, 4:3 desktop | integrated, reviewed | حلقة قرآنية يجلس فيها معلّم مع عدد من الطلاب حول مصاحفهم |
| 05 | `home/parent.webp` | Parent experience (product preview overlaps its lower edge) | 1600×1000 | 16:10; keep the lower 35% free of detail | integrated, reviewed | أمّ تجلس بجوار ابنتها وتصغي لمراجعتها من المصحف في غرفة معيشة مضاءة بنور النهار |
| 06 | `home/methodology.webp` | Methodology | 1600×900 | 16:9 | integrated, reviewed | مصحف مغلق على حامل خشبي بجوار دفتر ملاحظات وقلم على طاولة |
| 07 | `resources/memorization.webp` | Article thumbnail: memorisation tips | 800×600 | 4:3 | integrated, reviewed (no readable text) | مصحف مفتوح بجوار دفتر مراجعة على طاولة خشبية |
| 08 | `resources/tajweed.webp` | Article thumbnail: tajweed | 800×600 | 4:3 | integrated, reviewed (no readable text) | طالب يتابع آيات المصحف بإصبعه أثناء تعلم التجويد |
| 09 | `resources/family.webp` | Article thumbnail: family guidance | 800×600 | 4:3 | integrated, reviewed (no readable text) | أم تستمع لابنها وهو يراجع محفوظه في البيت |
| 10 | `home/cta-background.webp` | Final call to action, and login side panel | 2400×900 | wide; **darkest and calmest on the right** (Arabic text sits there under an emerald gradient) | integrated, reviewed | decorative, empty alt |

Articles in categories without a dedicated thumbnail (educational guidance, platform announcements) use a typographic pattern cover, not a photograph.

Teacher cards keep initial-based avatars. No teacher portraits are planned until real, approved photos exist.


## R3.2 integration notes (crop and position decisions)
- **01 hero:** subject sits right of centre. Desktop/tablet arch 4:5 `object-center`; mobile is a wide 5:4 arch with `object-[75%_14%]` so face and book stay in frame. Hadith caption over a bottom scrim; the floating product card was removed so the photograph carries the hero.
- **02 about:** replaced with a sharper image supplied by the user (1122×1402, WebP q86; the source PNG was removed from `public/` in R10.1 and remains in git history, commit `9ea3bbf`). 4:5 mobile/desktop (uncropped), square on tablet with `object-[50%_70%]` so the hand and book stay in frame. The compact record card overlaps the bottom corner.
- **03 programs:** 2:1 strip under the level tabs (desktop only), `object-[50%_35%]`.
- **04 halaqat:** 16:10 mobile, 4:3 desktop, centred on the teacher.
- **05 parent:** 16:10, the product preview overlaps the lower part; faces stay clear.
- **06 methodology:** 16:9, no crop issues.
- **07-09 thumbnails:** 4:3, no changes.
- **10 CTA:** wide; text sits on the dark right side under an emerald gradient. No longer used on the login panel (cropping a tall panel from it turned it into blur).
- **Text check:** no readable Arabic or Quranic text in any image. Quran pages are blurred, covers show ornament only.
- **Parallax:** only the about image (subtle, about ±8px measured). Disabled for reduced motion, touch and small screens.

## About image: display cap and recommended replacement source

The master is 1122×1402. To keep it from being enlarged on high-density screens, the frame is capped at 34 rem (544 CSS px) at every width, which is 1088 device px on a 2× screen (1.05× including the 1.08 parallax scale). The file is never resampled or upscaled; the cap only limits how large the frame can grow. On 1× screens it is downscaled.

When a replacement photo is available, supply it at **at least 1600×2000 px (4:5)**, ideally 2200×2750, export as WebP q≈80–86 and update `width`/`height` in the `Photo` call. With that source the cap can be raised (a 2× screen needs about 2.2× the frame width in pixels, plus 8% for the parallax scale). A larger source also allows `-800`/`-1280` `srcset` siblings so phones download less.
