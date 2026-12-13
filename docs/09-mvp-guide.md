# MVP Guide: What Works Today and How to Try It

> **Update (Dec 13, 2026):** All screens were removed so we can redesign them from scratch. The logic (`src/services`), demo data (`src/data`), and components are still here. This guide describes the first version; the old screens are saved in git history (commit `9919e8a`).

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

## What is "demo mode"?

Right now everything is saved **on your phone only**. The app comes with a sample trip, "Chicago Spring Break," with five pretend friends who have already added ideas, voted, and paid for things. This lets one person show every feature during the FBLA presentation.

- To join a second trip, tap **Join trip** and type the code **SEAWKD**.
- To start over, go to **Profile → Reset the demo**.

The Supabase database is built and secured (see [Database Guide](../supabase/README.md)), but the app does **not** sync with it yet. That is the next big step.

## What each screen does

| Screen | What you can do |
|---|---|
| Welcome | 3 short slides, then type your first name |
| Trips (home) | See your trips, make a new one, or join with a code |
| Trip page | Shows your "next step," the group, the join code, and links to every tool |
| Group Fit | Pick when you're free, your daily budget, pace, interests, and hard "no's." Only you see your answers. The group sees a summary with no names. Budget stays hidden until 3 people answer. |
| Ideas Inbox | Every idea in one list. Filter by type. Vote Yes, Maybe, or Pass. |
| Add an idea | Paste a TikTok, Instagram, YouTube, or Google Maps link. The app keeps the link and guesses the name and type. |
| Decision Room | Ranks ideas out of 100 using schedule (35%), budget (25%), votes (20%), time needed (10%), and interests (10%). Says *why* each idea ranked high. Ideas that hit someone's hard "no" or go over budget are set aside, not hidden. |
| Plan | The schedule by day. Each item is Confirmed, Flexible, Backup, or Done. Add a backup plan and swap it in with one tap (for example, if it rains). The app warns you about time conflicts. |
| Wallet | Add costs, split evenly or by custom amounts, and see the fewest payments needed to settle up. |
| Chat | Group messages. A message can link to an idea. |
| Map | Every idea as a pin, with type filters. A list under the map shows the same info for screen readers. |
| Profile | Your stats, demo-mode info, the design system page, and "Reset the demo." |

## About the design

We studied screenshots of other travel apps (sky-blue backgrounds, white cards sliding up over a big picture, rounded pill buttons, a floating tab bar). We borrowed those **patterns** but made our own screens, colors, and art. FBLA judges look for original work, so we do not copy any other app's logo, art, or exact layout.

## Known limits (honest list)

- No real accounts or syncing yet. Two phones cannot see the same trip.
- The share sheet ("Share to Together We Go" from TikTok) needs a development build, not Expo Go. Today you paste links instead.
- Tested with automated tests and in a web browser. It has **not** been tested on a real phone yet. Please try it and report anything that looks off.
- Dates on the "New trip" form are typed as YYYY-MM-DD. A real date picker is planned.

## Where the code lives

| Folder | What's inside |
|---|---|
| `src/app/` | One file per screen (Expo Router) |
| `src/components/` | Shared pieces like the tab bar, chips, avatars, and trip cards |
| `src/services/` | The "brains": Group Fit math, decision scoring, plan conflicts, cost splitting, link reading. All have tests. |
| `src/data/` | The demo trip, the list of actions (reducer), and saving to the phone |
| `src/domain/` | The shapes of our data (Trip, Place, Vote, and so on) |
