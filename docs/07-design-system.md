# Design System

A **design system** is our set of reusable building blocks: colors, text sizes, spacing, and components like buttons and cards. Every screen is built from these blocks, so the app looks the same everywhere and accessibility is built in once instead of 50 times.

![The design system gallery in light and dark mode](images/design-system-light-dark.png)

To see it live, open the app and tap **Open the design system**.

## Where things live

| Folder | What's in it |
|---|---|
| `src/theme/tokens.ts` | All colors (light and dark), spacing, corner sizes, text styles, and animation timing. **The only place raw colors are allowed.** |
| `src/theme/ThemeProvider.tsx` | Picks light or dark mode from the phone setting. Use `useTheme()` in any component. |
| `src/theme/contrast.ts` | Math that checks if two colors have enough contrast. |
| `src/components/ui/` | The components below. Import them from `@/components/ui`. |

## Design tokens

**Tokens** are named values. We write `colors.primary`, not `#0B6E69`. If we change the brand color later, we change it in one file.

| Token group | Examples | Rule |
|---|---|---|
| Colors | `background`, `surface`, `text`, `textMuted`, `primary`, `danger`, `status.confirmed` | Every color has a light and a dark version. |
| Spacing | `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24 | Everything lines up on a 4-point grid. |
| Radius | `sm` 8, `md` 12, `lg` 16, `pill` | Buttons use `md`, cards use `lg`, badges use `pill`. |
| Typography | `display`, `title`, `heading`, `body`, `small`, `label`, `caption` | Body text is 17 points, Apple's default. |
| Motion | `fast` 150 ms, `base` 250 ms, `slow` 350 ms | From the [research doc](06-design-research.md): keep motion short. |

**Brand colors:** deep teal (`#0B6E69`) for main actions, with a burnt orange accent (`#B93E0D`) for highlights. Teal feels calm and trustworthy (good for money and group decisions). Orange adds energy (travel, fun).

## Components

| Component | What it's for | Accessibility built in |
|---|---|---|
| `AppText` | All text. Use instead of `<Text>`. | Grows with the phone's font size (up to 2x). Titles are marked as "header" so screen reader users can jump between sections. |
| `Button` | Main actions. Variants: `primary`, `secondary`, `ghost`, `danger`. | 48 points tall minimum. Says "busy" while loading and "dimmed" when disabled. Shrink animation is skipped when Reduce Motion is on. Light tap vibration. |
| `IconButton` | A button that's just an icon (close, add). | The `accessibilityLabel` is **required**. TypeScript won't let you forget it. 48 x 48. |
| `Card` | Groups info (a trip, an idea, a plan item). Can be tappable. | When tappable, it's read as ONE button with one clear label, like "Kayak tour, Saturday 2 PM, confirmed." |
| `TextField` | Typing boxes. | The label is always visible (not just placeholder text). Errors show an icon AND words, and the screen reader reads them. The outline thickens and changes color when focused. |
| `StatusBadge` | Confirmed, Flexible, Backup, Done, Needs vote, Conflict. | Every status has a **color, an icon, and a word**. It works for color-blind users and on black-and-white printouts. |
| `Screen` | Wraps every screen. | Keeps content away from the notch and home bar. |

### Glass and iPhone-style pieces (December rebuild)

| Component | What it's for | Accessibility built in |
|---|---|---|
| `Glass` | A floating piece of real Liquid Glass (iOS 26+). Falls back to blur on older iPhones and a solid card on Android and web. | Turns solid when "Reduce Transparency" is on. Only used for controls, never for paragraphs. |
| `GlassGroup` | Lets nearby glass pieces melt together (iOS 26+). | Layout only. |
| `GlassButton` | Floating pill button. `prominent` tints it brand blue. | 52 points tall. Same blue (#1D64D8) in light and dark so white text always passes (5.4 : 1). |
| `GlassChip` | Floating filter pill (Map). | Read as a checkbox; selected shows a check mark, not just color. |
| `Section` + `Row` | iPhone Settings-style lists with colored icon squares. | Each row is read as one item ("Group Fit, 4 of 5, button"). Rows are 56+ points tall. |
| `HeaderActions` | Buttons in the top-right of a header. Real system toolbar buttons on iPhone. | Every button needs a spoken label. |
| `Icon` | SF Symbols on iPhone, Lucide on Android/web. | Hidden from screen readers; the words beside it carry the meaning. |
| `TripHeroCard` | Big colorful trip card with the next step on glass. | Read as one button with the trip, dates, people, and next step. Card colors are tested for white text (4.5 : 1+). |

### Map and "next step" patterns (December 14 update)

samy shared 8 screenshots of the Flighty app (saved in `design-inspiration/map`, `onboarding`, and `profile`). We learned from the *patterns* and did not copy the art, names, or layouts, because FBLA judges score originality. Here is what we took:

| Pattern we learned | Where we use it | Our component |
|---|---|---|
| The map is the whole screen, and a white sheet with big rounded corners slides up over it. | Map layers panel. Trips home already works this way over the sky. | `MapLayersPanel` |
| Map tools live in one tall glass pill on the right edge, one icon per tool. | Map: switch between standard and satellite, and open weather. | `MapControlStack`, `MapControlButton` |
| A small glass legend at the top explains the map colors. | Shows when rain radar is on. | `RadarLegend` |
| Layer rows have a picture tile on the left, two lines of text, and a control on the right. | Rain radar and weather effects rows. | `LayerRow` (inside `MapLayersPanel`) |
| A soft gray "tip" card with a round icon, a title, one line of help, and blue pill buttons. | Trips home, when you have no trips. | `TipCard`, `PillAction` |
| The weather right now on a small pill. | Top of the Map. | `WeatherChip` |
| Weather you can *see*: rain or snow gently falling. | Over the Map, when it's raining or snowing at your trip. | `WeatherEffect` |

**Weather data.** We use two free services, and neither needs an API key. Open-Meteo gives the weather right now, and RainViewer gives the rain radar pictures. RainViewer's free plan is for personal and school use, refreshes every 10 minutes, and only has one color style. It also stops at zoom level 7, so radar looks soft when you zoom in close. Both services are listed in [docs/13](13-sources-and-licenses.md).

**Motion and accessibility rules for the weather effect:**
- It's decoration, so screen readers skip it and taps go right through it.
- Drops are thin and see-through, so pins and names stay readable.
- When "Reduce Motion" is on, it isn't drawn at all.
- It never covers glass, and it never fades glass (fading breaks Liquid Glass).

**What we fixed after testing it on the simulator (December 14, evening).** It was really snowing in Chicago, so we saw the snow effect live.
- On satellite, Apple's glass turns dark by itself to match the dark photo. Dark text on it was hard to read, so the Map switches its controls to light text whenever satellite is on (`ThemeProvider scheme="dark"` around the Map).
- The Standard and Satellite choices in the panel show a real tiny map of your trip, not colored boxes.
- Names under pins piled up when many pins were close. Now a name shows only for the pin you pick, or when there are 4 pins or fewer. On satellite, names are white with a soft dark shadow.
- The weather pill stays when radar is on, and the radar key sits right under it.
- Snowflakes are soft white dots with a faint shadow (no outline). Raindrops are thin, slanted, see-through lines.

Screenshots: `docs/images/dec14/` (map-standard-snow, map-satellite-radar-snow, map-panel-standard, map-panel-satellite, map-rain-effect).

### Welcome picture, profile setup, and header buttons (December 14)

| Pattern we learned | What we made (our own look) | Code |
|---|---|---|
| A friendly picture at the top of the welcome screen. | A small globe in a sky glow, a dotted trip path over it, three friend bubbles with initials, a map pin, and a cloud. Drawn in code, so it's sharp on every phone and is not copied art. Screen readers skip it. | `FriendsGlobe` |
| A "set up your profile" step right after sign-up. | A big initial circle, your first name, and 8 colors to pick from. "Skip for now" is always there. It opens once; later you can change it under Profile → Edit profile. | `app/profile-setup.tsx`, `ProfileSetupGate` |
| Round outlined buttons beside a big title. | On Trips home: invite friends, new trip, and your avatar (opens Profile). Each is 44 points, the size Apple says is easy to tap. | `RoundButton` (in Trips home) |

**Avatar colors.** We changed some colors so white letters pass 4.5 : 1 on every one of them, and swapped a second purple for slate so all 8 look different. A test checks every color (`contrast.test.ts`). Your pick is saved in the new `avatar_color` column (see the migration `20261215000000_profile_avatar_color.sql`). If nobody picked one, the app picks a color from your account id, so you look the same on every phone.

Screenshots: `docs/images/dec14/` (onboarding-friends-globe, profile-setup, trips-header-buttons).

### My Trips home redesign (December 15)

| Pattern we learned | What we made (our own look) | Code |
|---|---|---|
| A short, friendly picture at the top instead of a tall banner. | The sky takes about a quarter of the screen. In the middle is a glass globe: the land slowly turns, the globe floats a little, and a dotted trip path ends at a red pin. Tap it and the Map tab opens. With Reduce Motion on, it stands still. | `BrandGlobe` |
| A small status pill like the ones in Apple Fitness. | A glass pill in the sky's top left. The suitcase side shows your active trips; tap it to show only those (it turns solid blue, and an "Active trips only ×" chip appears). The people side shows invitations; a red dot shows only when someone has invited you. | `ActivityPill` |
| Big photo cards for each trip. | A real photo of the city (with its credit on its own line), then a colored status pill (Planning, Upcoming, In progress, Completed) and a countdown like "In 88 days". Under the photo: dates, name, place, faces, and "5 travelers". If there's no photo, the colored cover from before shows. | `TripHeroCard`, `services/destinationPhoto.ts` |
| A progress bar that means something. | The bar counts 10 real planning jobs: your Group Fit, inviting friends, 3+ ideas, your votes, everyone's Group Fit, a locked plan, every day planned, a backup plan, costs added, and settling up. Nothing is made up. | `services/tripProgress.ts` |
| One clear "next step." | Under the bar, one tappable box says the most useful next job, with a red "Important" dot if it's urgent. Tapping it opens the screen where you do that job. | `TripHeroCard` (`taskHref`) |
| A ••• menu on each card. | Apple's own action sheet: invite friends, edit trip details (organizer only), duplicate trip, choose a cover photo, archive (asks first), or leave trip (asks first, in red). | `components/trip/tripMenu.ts` |
| Big text and dark mode. | With the biggest text sizes, the round buttons move under the title and long lines wrap instead of getting cut off. In dark mode the sky turns navy and the clouds fade back. | Trips home, `SkyBackground` |

Screenshots: `docs/images/dec15/` (trips-home, trips-home-dark, trips-home-large-text, trip-menu, invitations-empty).

### Colors (December update)

Backgrounds match iPhone system colors (light gray #F2F2F7, and true black in dark mode). The main color is sky blue (#1D64D8 light, #7DBEFF dark). Muted text is darker than before (#4A4A55), so it passes the stricter AAA level (7 : 1) on white. All pairs are checked in `src/theme/__tests__/contrast.test.ts`.

## Accessibility rules (and how we prove them)

These rules come from WCAG 2.2 (the official web accessibility rules, which apps follow too) and Apple and Google's design guides.

| Rule | How we enforce it |
|---|---|
| Text contrast at least **4.5 : 1** | `src/theme/__tests__/contrast.test.ts` checks **every** text color on **every** background, in light AND dark mode. If someone picks a bad color, the test fails. Our lowest is 5.6 : 1. |
| Control outlines and focus rings at least **3 : 1** | Same test file. |
| Tap targets at least **48 x 48** | Built into `Button`, `IconButton`, and `TextField`. Tested. |
| Never color alone | `StatusBadge` always has an icon and a word. Tested for all 6 statuses. |
| Screen reader labels and roles | Every component sets `accessibilityRole` and a label. Tested in `src/components/ui/__tests__/accessibility.test.tsx`. |
| Text grows with phone settings | We never turn off font scaling. We only cap it at 2x so layouts don't break. |
| Respect Reduce Motion | `Button` uses Reanimated's `useReducedMotion()`. New animations must do the same. |
| Dark mode | Every color has a dark version, and the app follows the phone setting. |

**Honest limit:** automated tests catch a lot, but not everything. We still need to use the app with **VoiceOver** (iPhone) and **TalkBack** (Android) turned on, and run Google's **Accessibility Scanner**. That's in the [Test Plan](05-test-plan.md).

## How to add a new component

1. Make the file in `src/components/ui/` (or `src/components/` if it's for one feature, like `DecisionCard`).
2. Use `useTheme()` for every color and size. No raw hex colors.
3. Set `accessibilityRole` and `accessibilityLabel`.
4. Make anything tappable at least `minTapTarget` (48) in size.
5. If it moves, check `useReducedMotion()`.
6. Add it to the gallery in `src/app/design-system.tsx`.
7. Add a test in `src/components/ui/__tests__/`.

## Coming next (planned components)

`TripCard`, `Avatar`, `EmptyState`, and a vote bar are now built (see above). Still planned: a real date picker and a `MoneyInput` with a dollar sign built in.
