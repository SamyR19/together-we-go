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

### App pieces (added with the MVP)

These live in `src/components/` and are built from the pieces above.

| Component | What it's for | Accessibility built in |
|---|---|---|
| `SkyBackground` | The sky-blue gradient with clouds at the top of Home and the trip page. | Clouds are decoration, so screen readers skip them. |
| `FloatingTabBar` | The rounded, frosted tab bar at the bottom (Trips, Map, +, Profile). | Each tab has a word under its icon, is 56 points tall, and is read as "tab, selected." |
| `SheetScreen` | Pop-up sheets (New trip, Add an idea, Add an expense) with a pinned save button. | Close button is labeled; the save button never scrolls away. |
| `Chip` | Small pill toggles for filters and choices. | Read as a checkbox with "checked" state; selected chips also show a check mark, not just color. |
| `SelectRow` | A full-width row with a round check on the right (pick a person, pace, and so on). | Read as a radio button or checkbox; selected rows show a check, not just a color. |
| `StatTile` | Big number with a small label ("3 Trips"). | Read as one item: "3 Trips." |
| `Avatar` / `AvatarStack` | Colored circles with a first letter. | The stack is read as a list of names. |
| `EmptyState` | A friendly message when a list is empty. | The emoji is hidden from screen readers. |
| `VoteButtons` | Yes / Maybe / Pass on an idea. | A radio group: "Yes for Art Institute, selected." |
| `ScoreBar` | The 0-100 bar in the Decision Room. | Read as a progress bar with its number. |

### Colors (December update)

We switched the main color to a sky blue (`#1D64D8` in light mode, `#7DBEFF` in dark mode) and rounded the corners more (cards 20, sheets 28, buttons fully round). All color pairs still pass the WCAG AA contrast test in `src/theme/__tests__/contrast.test.ts`.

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
