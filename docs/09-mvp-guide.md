# MVP Guide: What Works Today and How to Try It

> **Update (Dec 14, 2026):** The screens were rebuilt from scratch with Apple's Liquid Glass look. See "About the design" below.

This is the first working version of Together We Go. It runs on your phone in **Expo Go**, with no account and no internet needed.

![Main screens, light mode](images/mvp-screens-light.png)
![Main screens, dark mode](images/mvp-screens-dark.png)

## How to run it on your phone (Expo Go)

1. On your phone, install **Expo Go** from the App Store or Google Play. Update it if you already have it (this project uses Expo SDK 58).
2. On your computer, get the code and install:

   ```bash
   git clone https://github.com/SamyR19/together-we-go.git
   cd together-we-go
   git checkout claude/project-thread-kp9xf4   # until the pull request is merged
   npm install
   cp .env.example .env
   npm run start:go
   ```

3. A QR code shows up in the terminal.
   - **iPhone:** open the Camera app and point it at the QR code.
   - **Android:** open Expo Go and tap "Scan QR code."
4. Your phone and computer must be on the **same Wi-Fi**. If school Wi-Fi blocks it, run `npm run start:go -- --tunnel` instead.

To try it in a web browser instead, run `npm run web`. The map is phone-only, so the web shows a list there.

## Two ways to use it: demo or account

After the welcome slides, you pick one:

**Try the demo (no account, no internet).** Everything is saved on your phone only. The app comes with a sample trip, "Chicago Spring Break," with five pretend friends who have already added ideas, voted, and paid for things. This lets one person show every feature to judges, even in airplane mode.

- To join a second trip, tap **Join trip** and type the code **SEAWKD**.
- To start over, go to **Profile → Reset the demo**.

**Create an account (email and password).** Your trips are saved in our Supabase database, so friends see the same trip on their own phones.

- **Sign up** asks for your first name, email, and a password (at least 8 characters, with a letter and a number). Mistakes show in red with an icon and plain words.
- **Sign in** and **Forgot password?** are on the same screens. The reset email has a link that opens the app so you can pick a new password.
- **Sign out** is on the Profile screen. Your trips stay in your account.

### How syncing works (signed in)

1. When you change something (vote, add an idea, send a message), you see it right away.
2. In the background, the app saves just that change to the database. If it fails (no internet), you get a message and the app shows the last saved version again, so it never lies.
3. Friends' phones get the change live through **Supabase Realtime** (chat, votes, ideas, the plan, and costs). Every phone also refreshes when you open the app.
4. A copy is kept on the phone, so your trips still show if the internet is slow.

### Privacy, same as before

- Your **budget, pace, likes, and "no" list** are readable only by you (a database rule called Row Level Security). The group sees a **summary** from the `get_group_fit_summary` function: ranges and counts, no names. Budgets stay hidden until 3 people answer.
- Your **free times** are shared with people in the trip, so the app can find times that work for everyone.
- Leaving a trip deletes your private answers (another database rule).

### Settings in the Supabase dashboard (for the team, not the app)

- **Authentication → Sign In / Providers → Email → "Confirm email."** If it's on, new accounts must tap a link in their email before signing in. For judging, turning it **off** lets people sign up and start right away.
- **Authentication → URL Configuration → Redirect URLs.** Add `exp://**` (Expo Go) and `togetherwego://**` (a future app build) so the "reset password" link can open the app.

## What each screen does

| Screen | What you can do |
|---|---|
| Welcome | 3 short slides with a big headline and a big blue Continue button, then your first name. Each slide slides in gently (about a quarter of a second, no bounce). |
| Trips (home) | A sky at the top, then a white "My Trips" sheet with a big card per trip (its next step is on glass). Join with a code or add a trip. |
| Trip page | The trip's colors run up under the glass back button. The join code (tap to copy) and "5 going" sit on glass. Below, a rounded sheet shows the one next step and every tool. |
| People | Everyone in the trip, their role, and whether they've done Group Fit (never their answers). Copy or share the join code. **Leave trip** asks first, then removes the trip from your phone. |
| New trip | Name, place, Apple's own date pickers for start and end, and a cover picture (city, beach, mountains, and more). |
| Group Fit | Pick when you're free, your daily budget, pace, interests, and hard "no's." Only you see your answers. The group sees a summary with no names. Budget stays hidden until 3 people answer. |
| Add an idea | Paste a TikTok, Instagram, YouTube, or Google Maps link. The app keeps the link and guesses the name and type. |
| Ideas | Every idea in one ranked list, and you vote right on the card. Ranks ideas out of 100 using schedule (35%), budget (25%), votes (20%), time needed (10%), and interests (10%). Says *why* each idea ranked high. Ideas that hit someone's hard "no" or go over budget are set aside, not hidden. |
| Plan | The schedule by day. Each item is Confirmed, Flexible, Backup, or Done. Add a backup plan and swap it in with one tap (for example, if it rains). The app warns you about time conflicts. Adding an idea to the plan also posts a message in Chat, so nobody misses it. |
| Wallet | Add costs, split evenly or by custom amounts, and see the fewest payments needed to settle up. |
| Chat | Group messages. A message can link to an idea. |
| Map | The whole screen is the map, with round pins and names. A glass filter button opens a glass filter panel with counts. Tap a pin to see it on glass at the bottom. |
| Profile | Your avatar on a sky, your numbers on glass tiles, and "Reset the demo" (it asks first). |

## About the design

**Liquid Glass.** On an iPhone with iOS 26 or newer, the app uses Apple's real Liquid Glass in three ways:
1. **The tab bar is the iPhone's own** (`expo-router/native-tabs`, which is Apple's `UITabBar`). It bends the content under it, the selected tab slides between icons, and the bar shrinks when you scroll.
2. **Buttons are Apple's own glass buttons.** Our `Button` turns into a SwiftUI button with `.buttonStyle(.glassProminent)` (blue) or `.glass` through Expo UI (`@expo/ui/swift-ui`). iOS draws these itself.
3. **Floating controls use `GlassView`** from `expo-glass-effect`, which wraps Apple's `UIGlassEffect`: map filters, the join code, the chat bar, profile stat tiles, the next step on trip cards, and sheet close buttons. Headers on inner screens are the system's own glass headers.

Following the Expo docs, glass is never faded with opacity (it stops drawing), and it isn't clipped with `overflow: hidden`.

**How to check it's real:** run it in Expo Go on an iPhone with iOS 26+. Scroll the Trips list and watch the tab bar shrink. Press and hold a glass button and it should flex and shine. Screenshots from a web browser can't show glass.

**On other phones** it falls back on its own: older iPhones get a frosted blur, and Android and the web get solid cards with a soft shadow. If someone turns on **Reduce Transparency**, the glass turns solid.

**Icons** are Apple's SF Symbols on iPhone and matching Lucide icons on Android. There are no emoji icons. Each idea type (food, cafe, museum, and so on) and each cost type has its own color, shown as a white icon on a rounded colored square, like iPhone Settings. The same colors are used for map pins. All of them live in one file: `src/domain/categories.ts`.

We studied other travel apps for patterns, but the screens, colors, and art are our own. FBLA judges look for original work.

## Known limits (honest list)

- The cover picture you pick is saved on your phone, because the database has no "cover" column yet. Friends see a cover picked from the trip's id. Adding a `cover` column would fix this.
- If you change something with no internet while signed in, it doesn't save. You see a message and can try again. (Demo mode works fully offline.)
- Two separate accounts on two phones haven't been tested together yet. The syncing code has automated tests that check every database call it makes.
- The share sheet ("Share to Together We Go" from TikTok) needs a development build, not Expo Go. Today you paste links instead.
- Tested with automated tests, on the iOS 26 Simulator, and on a real iPhone in Expo Go. The screenshots above came from a web browser, so they show the fallback look, not the glass.
- Trips made before this update had an emoji cover. The app changes them to the closest new cover when it opens.

## Where the code lives

| Folder | What's inside |
|---|---|
| `src/app/` | One file per screen (Expo Router) |
| `src/components/` | Shared pieces: `glass/` (Glass, GlassButton, GlassChip), `list/` (iPhone-style Section and Row), Icon, trip cards |
| `src/services/` | The "brains": Group Fit math, decision scoring, plan conflicts, cost splitting, link reading. All have tests. |
| `src/data/` | The demo trip, the list of actions (reducer), and saving to the phone. `auth.tsx` handles sign-up, sign-in, and sign-out. `store.tsx` picks demo or account mode. |
| `src/cloud/` | Syncing: `load.ts` downloads your trips, `rows.ts` turns database rows into app data, `sync.ts` saves each change. All tested. |
| `src/domain/` | The shapes of our data (Trip, Place, Vote, and so on) |
