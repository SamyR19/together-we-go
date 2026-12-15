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

## Accounts: everyone uses the real app

There is no demo mode. Every screen runs on real data in our Supabase database, so the app needs internet. After the welcome slides you pick **Create an account** or **Sign in**.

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
| Welcome | 3 short slides with a big headline and a big blue Continue button, then a picture of a globe with friends and a trip path, and Create an account or Sign in. Each slide slides in gently (about a quarter of a second, no bounce). |
| Set up your profile | Opens once, right after you first sign in. Type your first name and pick one of 8 avatar colors. You can skip it and change it later in Profile → Edit profile. |
| Trips (home) | A short sky with a glass globe (tap it to open the Map). A small pill shows your active trips (tap to show only those) and invitations (tap to see them; a red dot means someone invited you). Below, a "My Trips" sheet with one photo card per trip: its status, a countdown, who's going, a progress bar of 10 real planning jobs, and one next step you can tap to go do it. The ••• button lets you invite, edit, duplicate, change the cover photo, archive, or leave. Under the cards: "Have a code?" to join a friend's trip, and an Archived list you can open. |
| Invitations | Trips a friend added you to, with who invited you. Join or Decline (Decline asks first). If there are none, a button lets you join with a code instead. |
| Edit or duplicate a trip | From the ••• menu. Edit changes the name, place, dates, and cover for everyone (organizer only). Duplicate makes a copy called "(copy)" that you can change before saving. |
| Trip page | The trip's colors run up under the glass back button. The join code (tap to copy) and "5 going" sit on glass. Below, a rounded sheet shows the one next step and every tool. |
| People | Everyone in the trip, their role, and whether they've done Group Fit (never their answers). Copy or share the join code. **Leave trip** asks first, then removes the trip from your phone. |
| New trip | Name, place, Apple's own date pickers for start and end, and a cover picture (city, beach, mountains, and more). |
| Group Fit | Pick when you're free, your daily budget, pace, interests, and hard "no's." Only you see your answers. The group sees a summary with no names. Budget stays hidden until 3 people answer. |
| Add an idea | Paste a TikTok, Instagram, YouTube, or Google Maps link. The app keeps the link and guesses the name and type. If the same link or a very similar name is already saved, it asks "Already saved. Add anyway?" |
| Ideas | Every idea in one ranked list, and you vote right on the card. Ranks ideas out of 100 using schedule (35%), budget (25%), votes (20%), time needed (10%), and interests (10%). Says *why* each idea ranked high. Ideas that hit someone's hard "no" or go over budget are set aside, not hidden. When the top ideas are within 5 points, a tie-breaker card lets everyone pick one favorite, or spin a wheel (only ideas nobody said "Not for me" to). The wheel's pick is posted in chat. |
| Plan | The schedule by day. Each item is Confirmed, Flexible, Backup, or Done. Add a backup plan and swap it in with one tap (for example, if it rains). The app warns you about time conflicts. Adding an idea to the plan also posts a message in Chat, so nobody misses it. Tap an item to **move it to another day** (same times); it warns you if that clashes with something. |
| Wallet | Add costs, split evenly or by custom amounts, and see the fewest payments needed to settle up. |
| Chat | Group messages. A message can link to an idea. |
| Map | The whole screen is the map, with round pins. A glass filter button opens a filter panel with counts. Tap a pin to see it on glass at the bottom. On the right, one glass pill switches between **Standard and Satellite** and opens **Map and weather**: turn the rain radar on or off, and turn the weather effect on or off. The weather right now (for example "33° Snow") sits on a pill at the top. When it's raining or snowing at your trip, soft rain or snow falls over the map (it turns off when Reduce Motion is on). |
| Profile | Your avatar on a sky, your numbers on glass tiles, your email and sync status, Edit profile (name and color), and Sign out (it asks first). |
| Recap | After the trip: plans marked Done, the group's top-voted ideas, money spent per person per day compared with the group budget, and everyone's favorite moment (posted to chat). |
| Share to Together We Go | In TikTok, Instagram, YouTube, Safari, or Maps, tap Share → Together We Go. The app opens, you pick the trip, and the link lands on Add an idea. (Real app build only.) |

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

- **Offline is view only.** With no internet, you can still open your trips, the plan, the wallet, the chat, and photos you've already seen. A pill at the top says "Offline: view only" and when the phone last saved a copy. If you try to change something, the app tells you to try again when you're back online, instead of pretending it saved.
- Two separate accounts on two phones haven't been tested together yet. The syncing code has automated tests that check every database call it makes.
- **Share to Together We Go** only works in the real app build (see [Developer Setup](08-dev-setup.md)). In Expo Go, paste links instead.
- Tested with automated tests, on the iOS 26 Simulator, and on a real iPhone in Expo Go. The screenshots above came from a web browser, so they show the fallback look, not the glass.
- **Cover photos:** when the organizer picks one, it's uploaded to a private storage bucket and everyone in the trip sees it. Other members can pick a cover too, but theirs stays on their own phone only.
- City photos need internet the first time. After that they are saved on the phone for 30 days. If a city has no photo, the colored cover shows.
- The rain radar comes from a free service that stops at zoom level 7, so radar looks soft when you zoom in close on a city.
- **Weather in the plan** only shows for trip days in the next 16 days, because that's as far as the free forecast goes. A trip in March won't show weather until early March.
- Trips made before this update had an emoji cover. The app changes them to the closest new cover when it opens.

## Taking the plan outside the app

- **Add to Calendar:** on the Plan screen, the calendar button adds the whole trip as an all-day event (with the plan in the notes). Open a plan and tap **Add to Calendar** to add just that one. The phone's own "New Event" screen opens already filled in, so the app never asks to read your calendar.
- **Share the plan:** the share button on the Plan screen makes a picture of the plan (good for a group chat or a story), or sends it as plain text.
- **Weather:** each day of the plan shows the forecast. On a rainy day it points at your backup, or suggests adding one for outdoor plans.

## Where the code lives

| Folder | What's inside |
|---|---|
| `src/app/` | One file per screen (Expo Router) |
| `src/components/` | Shared pieces: `glass/` (Glass, GlassButton, GlassChip), `list/` (iPhone-style Section and Row), Icon, trip cards |
| `src/services/` | The "brains": Group Fit math, decision scoring, plan conflicts, cost splitting, link reading. All have tests. |
| `src/data/` | The list of actions (reducer) and the store every screen reads. `auth.tsx` handles sign-up, sign-in, and sign-out. `seed.ts` is sample data used only by the automated tests. |
| `src/cloud/` | Syncing: `load.ts` downloads your trips, `rows.ts` turns database rows into app data, `sync.ts` saves each change. All tested. |
| `src/domain/` | The shapes of our data (Trip, Place, Vote, and so on) |
