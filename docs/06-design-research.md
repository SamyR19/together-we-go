# Design and Animation Research

This doc lists the tools we should use to make Together We Go look polished, feel smooth, and stay accessible. It is a **short list on purpose**. We are one person with six weeks, so every extra library is one more thing that can break the night before the competition.

Checked on **December 13, 2026**. Version numbers come from the npm registry on that day. Library versions change fast, so always install with `npx expo install` (it picks the version that matches our Expo SDK).

## The short answer

| Job | Use this | Skip this |
|---|---|---|
| Animations | **Reanimated 4** | Moti, the old `Animated` API |
| Touch gestures (swipe, drag) | **Gesture Handler 3** | Hand-made touch code |
| Fun illustrated moments | **Lottie** | Rive (for now) |
| Phone "tap" feeling | **expo-haptics** | Nothing else needed |
| Styling and components | **Our own small component kit + theme file** | Big UI kits (see below) |
| Bottom sheets | **Expo Router "form sheet" screens** first | Extra sheet library unless we need it |
| Long lists | **FlashList 2** | Plain `FlatList` for big lists |
| Images | **expo-image** | Plain `Image` |
| Icons | **lucide-react-native** | Mixing several icon sets |
| Maps | **react-native-maps** (already chosen) | expo-maps for now |
| Accessibility checks | **Built-in phone tools + AMA + a checklist** | Trusting a linter alone |

The rest of this doc explains each pick in plain words.

---

## 1. Animation

### Reanimated 4 (use it)

**What it is:** The main animation library for React Native, made by Software Mansion. Latest is **4.8.1** (Dec 4, 2026).

**Why:** Animations run on the phone's UI thread, not the JavaScript thread. That means they stay smooth (60 frames per second) even when the app is busy loading data. Version 4 also lets you write simple animations the same way you would in CSS on a website (for example, "fade this in over 300 ms"). That is much easier to learn than the old way.

**Good features for us:**
- **Layout animations:** cards slide in when a new idea is added and slide out when deleted, with one line of code.
- **Shared element transitions** (on by default since 4.8): a trip photo on the Home screen can "fly" into the top of the Trip Overview screen. Judges notice this kind of thing.
- **Reduce Motion support:** if a user turns on "Reduce Motion" in phone settings, we can turn big animations off. This is an accessibility point (see section 5).

**Tradeoff:** Reanimated 4 only works on React Native's **New Architecture**. That is fine, because new Expo apps use it by default. It also needs a helper package, `react-native-worklets`. `npx expo install` handles both.

### Gesture Handler 3 (use it)

**What it is:** Handles touches like swipe, drag, pinch, and long-press. Latest is **3.5.1**. It is now stable (it was in beta earlier in 2026).

**Why:** It works with Reanimated, so a drag can move a card smoothly with no lag. We need it for:
- Swiping a decision card to vote (the Decision Room).
- Dragging items to reorder the day plan (the Flex Itinerary).

**Tradeoff:** Version 3 changed how you write gestures (it uses "hooks" now). Many online tutorials still show version 2 code. If you copy a tutorial, check which version it uses.

### Lottie (use it, a little)

**What it is:** Plays small animations made by designers, saved as files. Latest is **7.5.2** (Dec 8, 2026). Works in Expo.

**Why:** Free animations from LottieFiles make empty screens and "success" moments feel friendly. Good places to use it:
- Empty Inbox ("No ideas yet...").
- A small celebration when the group locks in a decision.
- The loading screen in offline demo mode.

**Rules:** Keep it to 3 or 4 animations total. Keep each file small (under about 100 KB). Respect Reduce Motion: show a still image instead. Credit each one in `CREDITS.md`, since FBLA cares about sources.

### Skipped on purpose

- **Moti.** It was popular, but its last release was **January 2025**. Reanimated 4's CSS-style animations now do most of what Moti did. Don't add a library that has stopped updating.
- **Rive.** More powerful than Lottie (animations can react to taps), but it takes real time to learn its editor. Not worth it in six weeks. Maybe later.
- **Skia** (a drawing library). Great for custom charts and effects, but heavy. Only consider it if the Group Fit chart needs something plain views can't do.

### expo-haptics (use it)

Small vibrations that make taps feel real. Use a light tap when voting, and a "success" buzz when a decision locks. Built into Expo, no setup. Don't overuse it, or it gets annoying.

---

## 2. Styling and components

This is the biggest choice in this doc, and it's the one where I'll be most blunt.

### My recommendation: build our own small kit

Make about **10 to 12 components** ourselves (Button, Card, TripCard, DecisionCard, VoteBar, StatusChip, MoneyInput, TextField, Avatar, EmptyState, Sheet header), plus one **theme file** that holds our colors, font sizes, and spacing (these values are called **design tokens**).

**Why this beats a big UI kit for us:**
1. **It looks like *our* app.** Big kits make apps that look like every other app built with that kit. Judges see many apps; a custom look stands out.
2. **We can explain every line.** At the competition, judges ask "how does this work?" It is much stronger to say "I built this button to be accessible, here's how" than "the library did it."
3. **Fewer surprises.** We already know our component list from the [Architecture](04-architecture.md) doc. We don't need 60 components.
4. **Accessibility is built in from day one,** because we write the rules into each component (labels, roles, 44-point tap targets, never color alone).

**Tradeoff:** It's more work up front, maybe 2 to 3 days. But it saves time later, because there's no library to fight.

### If we want Tailwind-style classes: NativeWind 4

NativeWind lets you style with short class names like `p-4 rounded-xl bg-white`. If you already know Tailwind from web work, it's faster. Use the **stable version 4** (4.2.7). Version 5 is still a release candidate (not final). Don't build a competition app on a release candidate.

### Big kits we looked at, and why we're not picking them

| Kit | What's good | Why not for us |
|---|---|---|
| **gluestack-ui v5** | Accessible parts, copy-paste style | Needs NativeWind **v5**, which is not final yet. Risky. |
| **Tamagui** | Very fast, lots of parts | Hard to set up. Its special compiler can cause confusing build errors. |
| **React Native Paper** | Best accessibility defaults (big tap targets, screen-reader labels) | Looks like Google's Material Design, so the app will look generic on iPhone. |
| **HeroUI Native** | Nice-looking, new | Only at version 1.1. Not checked deeply. Too new to trust for a deadline. |

**Fair point the other way:** if you start running out of time in week 4, switching the Settings and Privacy screens to React Native Paper parts is a fine shortcut. Those screens don't need to be unique.

### Other small helpers (all built into Expo or tiny)

- **expo-image:** loads and caches photos, with a smooth fade-in and blurred placeholders. Use it for every trip photo.
- **FlashList 2** (by Shopify): a faster list. Use it for the Inbox and Chat, which can get long.
- **lucide-react-native:** one clean icon set, updated often. Stick to one set so icons match.
- **expo-blur** and **expo-glass-effect:** frosted glass for headers and tab bars. On iOS 26 and later, Apple's "Liquid Glass" look is available. Use it on the tab bar only; too much glass makes text hard to read (bad contrast).
- **expo-linear-gradient:** soft gradients behind trip headers.

### Bottom sheets

A **bottom sheet** is a panel that slides up from the bottom (we'll use one for "add an idea" and for voting details).

- **First choice:** Expo Router can show any screen as a native sheet (`presentation: 'formSheet'`). No extra library, and it uses the phone's own sheet, so screen readers already understand it.
- **Only if we need more control:** `@gorhom/bottom-sheet` (v5). It's the most popular, but its last release was May 2026. Test it with Reanimated 4.8 early (week 1) before relying on it.

---

## 3. Maps

Keep **react-native-maps** (1.29), as the [Architecture](04-architecture.md) doc says. It works in Expo Go with no setup, which makes testing easy. You only need Google Maps API keys when building for the app stores.

**expo-maps** is Expo's newer option (Apple Maps on iPhone, Google Maps on Android). It needs a development build and has fewer guides online. Not worth switching for this project.

**Map polish ideas:** custom pins in our brand color with a small icon per category (food, stay, activity). Animate a pin "bouncing" when you tap the matching card in the list.

---

## 4. Where the animation goes (motion plan)

Animation should **explain** what happened, not just decorate. Here's where it pays off in our main 7-minute demo loop:

| Screen | Animation | Why it helps |
|---|---|---|
| Home to Trip Overview | Trip photo flies into the header (shared element) | Shows "you're now inside this trip" |
| Inbox | New idea slides in from the top; deleted idea shrinks away | Shows where things went |
| Group Fit | Bars grow from zero when the screen opens | Draws the eye to the result |
| Decision Room | Swipe or tap to vote; vote bar fills smoothly; light haptic | Voting feels quick and fun |
| Decision locked | Short Lottie celebration + success haptic | Clear "we decided!" moment |
| Flex Itinerary | Drag to reorder; other items slide out of the way | Shows the plan changing live |
| Wallet | Numbers count up to the new total | Makes the change easy to notice |

**Timing rules:** most animations should be **200 to 350 ms**. Longer feels slow. Use "spring" motion for things you drag, and simple ease-out for things that appear.

**Reduce Motion rule:** if the phone's Reduce Motion setting is on, swap slides and flies for simple fades, and skip Lottie. Reanimated has a `useReducedMotion()` hook for this.

---

## 5. Accessibility tools

**Accessibility** means people with disabilities can use the app (for example, blind users with a screen reader, or people who need bigger text). It's in the FBLA rubric, and it's the right thing to do.

### Tools to use

1. **The phone's own checkers (free, best).**
   - iPhone: turn on **VoiceOver** and use the app with your eyes closed. On a Mac, Xcode's **Accessibility Inspector** points out missing labels.
   - Android: turn on **TalkBack**, and install Google's free **Accessibility Scanner** app. It flags small tap targets and low contrast.
2. **AMA (by NearForm).** Version 2.0 (Oct 2026). While you use the app, it highlights parts that break accessibility rules and logs them. Needs a development build (not Expo Go). We need a dev build anyway for the share sheet, so this fits.
3. **A color contrast checker** (like WebAIM's, free online). Check our theme colors once. Text needs a contrast ratio of at least **4.5 to 1**.
4. **Our own test checklist** in the [Test Plan](05-test-plan.md).

### A warning about the linter

`eslint-plugin-react-native-a11y` is the usual "accessibility linter," but its last release was **November 2024**, and it may not work with newer ESLint setups. Try it; if it fights the setup, drop it. The tools above matter more anyway.

### Rules to build into every component

- Every button and icon has an `accessibilityLabel` (what a screen reader says) and `accessibilityRole` (like "button").
- Tap targets at least **44 by 44 points**.
- Text grows with the phone's font size setting. Use `maxFontSizeMultiplier` only to stop layouts from breaking, not to block bigger text.
- Never use color alone for status (already in our design rules).
- Respect Reduce Motion (section 4).

---

## 6. Claude skills and helper repos

**Skills** are add-on instruction packs that make Claude better at a specific job. These can help while we build:

| Skill | Made by | What it helps with |
|---|---|---|
| **Expo plugin** (`expo-animation`, `expo-design-system`, `expo-ui`, `expo-router`, and more) | Expo (official) | Correct, current Expo code. **Most useful one.** Install: `/plugin install expo@claude-plugins-official` |
| **react-native-best-practices** | Callstack | Performance: smooth lists, animations, app speed |
| **react-native-skills** | Vercel | Mobile UI patterns, lists, animations, navigation |
| **Supabase agent skills** | Supabase (official) | Safer database and security rules. Install: `npx skills add supabase/agent-skills` |
| **frontend-design** | Anthropic | Good taste in color, type, and layout. Built for websites, but the design ideas still apply. |

**Be careful with random skills** from skill directory websites. Anyone can post one, and many are low quality or out of date. Stick to ones from the company that makes the tool.

### Design inspiration sources

- **Mobbin** (already connected to Claude in this project): real screenshots from top apps. Search things like "group voting," "trip itinerary," "expense split" to see how good apps solve the same problems.
- **Figma** (also connected): good for sketching screens before coding them.
- **Apple Human Interface Guidelines** and **Material Design 3**: the official rules for iPhone and Android design. Judges like hearing "I followed Apple's guidelines for..."
- **LottieFiles**: free animations (check each license).

Save screenshots you like to the design inspiration folder, with a note on *what* you liked (the layout? the colors? the animation?). That note becomes great material for the presentation.

---

## 7. Install list (for the build thread)

Don't install all of this on day one. Add each one when the screen that needs it gets built. Always use `npx expo install` so versions match.

```bash
# Week 1: base
npx expo install react-native-reanimated react-native-worklets react-native-gesture-handler
npx expo install expo-haptics expo-image expo-linear-gradient expo-blur lucide-react-native react-native-svg

# When building Inbox and Chat
npx expo install @shopify/flash-list

# When building empty states and the "decided!" moment
npx expo install lottie-react-native

# Map screen (already planned)
npx expo install react-native-maps

# Accessibility checks (needs a development build)
npx expo install @react-native-ama/core
```

## 8. Biggest risks

1. **Copying old tutorials.** Reanimated 4 and Gesture Handler 3 both changed their APIs. Old blog posts will give broken code. Check the date and version on anything you copy.
2. **Too much animation.** If everything moves, nothing stands out, and it can make some users feel sick. Use the motion plan table, and stop there.
3. **Release-candidate libraries.** Don't use anything marked alpha, beta, or RC (like NativeWind 5). A broken build during the demo costs more than any feature gains.
4. **Expo Go vs. development build.** Some tools (AMA, the share sheet) need a development build. Set it up in week 1, so it isn't a surprise in week 5.

## Sources

- Expo SDK 58 changelog: https://expo.dev/changelog/sdk-58
- Reanimated changelog: https://swmansion.com/changelog/react-native-reanimated/
- Gesture Handler 3 (App.js Conf 2026 recap): https://swmansion.com/blog/app-js-conf-2026-recap-gesture-handler-3-0-type-gpu-cli-screens-5-0-and-more
- Expo MapView docs: https://docs.expo.dev/versions/latest/sdk/map-view
- Expo Lottie docs: https://docs.expo.dev/versions/latest/sdk/lottie
- React Native UI libraries roundup (LogRocket): https://blog.logrocket.com/best-react-native-ui-component-libraries/
- gluestack-ui v5 release: https://gluestack.io/blogs/gluestack-ui-v5-stable-release
- NativeWind v5 release plan: https://github.com/nativewind/nativewind/discussions/1818
- React Native AMA: https://github.com/FormidableLabs/react-native-ama
- Expo skills: https://github.com/expo/skills
- Callstack agent skills: https://callstack.com/blog/announcing-react-native-best-practices-for-ai-agents
- Claude skills for UI/UX (Snyk roundup): https://snyk.io/articles/top-claude-skills-ui-ux-engineers/
- Version numbers and dates: npm registry (registry.npmjs.org), checked Dec 13, 2026
