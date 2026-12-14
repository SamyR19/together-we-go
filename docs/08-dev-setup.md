# Developer Setup

How to get Together We Go running on your computer and phone.

## What you need

- **Node.js 22** or newer ([nodejs.org](https://nodejs.org))
- **Git**
- A phone (iPhone or Android), or a simulator
- A free **Expo account** ([expo.dev](https://expo.dev)) for cloud builds

## 1. Get the code and install

```bash
git clone https://github.com/SamyR19/together-we-go.git
cd together-we-go
npm install
```

## 2. Add the database keys

```bash
cp .env.example .env
```

That's it. The `.env.example` file already has our Supabase URL and publishable key. (The `.env` file is ignored by git, so you can change it without affecting anyone else.)

If `.env` is missing, the home screen will say **"Demo mode (no .env file)"** instead of **"Database connected."**

## 3. Why we use a "development build," not Expo Go

**Expo Go** is a free app from the App Store that can run simple Expo projects. It's great for quick tests, but it only has a fixed set of features built in.

We need features Expo Go doesn't have:
- The **share sheet** (sharing a TikTok or Instagram link into our app). This is our Social Media Integration feature.
- **AMA**, the accessibility checker from the research doc.

So we use a **development build**: our own version of "Expo Go" with exactly the features we need. You build it once (about 15 to 20 minutes in the cloud), install it on your phone, and then code changes still show up instantly, just like Expo Go.

You only need to rebuild when we add a library with native code (the `npx expo install` output will usually mention it).

### Make a development build (cloud, no Mac needed)

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure      # first time only; links the project to your Expo account
npx eas-cli@latest build --profile development --platform android
# or --platform ios (needs an Apple Developer account, $99/year)
```

When it finishes, EAS gives you a link or QR code. Open it on your phone to install.

**iPhone note:** installing your own builds on a real iPhone needs a paid Apple Developer account. Without one, use the iOS Simulator on a Mac (`--profile development-simulator`) or an Android phone.

### Start the app

```bash
npm start
```

Scan the QR code with your phone's camera (iPhone) or the development build app (Android).

### Build it on a Mac (what we use now)

This makes the real app, with our icon, the launch screen, and the **Share to Together We Go** button. You need a Mac with **Xcode** (free in the Mac App Store) and **CocoaPods** (`brew install cocoapods`).

```bash
npx expo run:ios
```

The first build takes 5 to 10 minutes. After that, only JavaScript changes reload, and that's instant. The `ios/` folder is made for you (we never edit it by hand and git ignores it). If you change `app.json` or add a library with native code, run `npx expo prebuild --clean` and build again.

### Put it on your own iPhone (do this yourself)

1. Plug your iPhone into the Mac with a cable. On the phone, tap **Trust This Computer**.
2. On the iPhone, turn on **Settings → Privacy & Security → Developer Mode**, then restart the phone.
3. Open `ios/TogetherWeGo.xcworkspace` in Xcode.
4. In Xcode, open **Settings → Accounts** and sign in with your Apple ID. A free Apple ID works for testing; the app then works for 7 days before you build it again. (A paid Apple Developer account, $99 a year, is only needed for TestFlight or the App Store.)
5. Click the **TogetherWeGo** project, then for **both** targets (**TogetherWeGo** and **ShareExtension**) open **Signing & Capabilities** and pick your name under **Team**. If Xcode says the bundle ID is taken, change `com.togetherwego.app` to something unique like `com.yourname.togetherwego` (in `app.json` too).
6. Pick your iPhone at the top of Xcode and press the **Play** button.
7. The first time, the iPhone may say "Untrusted Developer." Go to **Settings → General → VPN & Device Management**, tap your Apple ID, and tap **Trust**.
8. On the Mac, run `npm start`. The app on your phone connects to it (same Wi-Fi).

### Quick look in Expo Go (still works, without sharing)

```bash
npm run start:go
```

Scan the QR code with the Camera app (iPhone). Your phone and computer must be on the same Wi-Fi; if not, add `-- --tunnel`. Everything works in Expo Go except **Share to Together We Go**, which needs the real build above. See the [MVP Guide](09-mvp-guide.md) for a full walk-through.

### TestFlight (later, only if you decide to pay for it)

TestFlight lets judges or classmates install the app from a link, with no cable. It **needs a paid Apple Developer account** ($99 a year). That's your call; nothing below has been run.

Everything in the project is ready for it:

- `app.json` has the bundle ID `com.togetherwego.app`, the icon, the launch screen, and `usesNonExemptEncryption: false` (so Apple doesn't ask about encryption every upload).
- `eas.json` has three build types:

| Build | Who it's for | Installs how |
|---|---|---|
| `development` | Us, while coding | Cable or QR code, connects to `npm start` |
| `preview` | A few testers' phones you register | Link from Expo |
| `production` | TestFlight and the App Store | TestFlight app; the build number goes up by itself |

Steps:

1. Join the Apple Developer Program at developer.apple.com (needs a parent if you're under 18).
2. Install the tools and sign in to Expo: `npm install -g eas-cli`, then `eas login`.
3. Give the cloud build our Supabase address and public key (the `.env` file is never uploaded). Run each once, pasting the values from `.env`:

```bash
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --environment production --visibility plaintext
eas env:create --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --environment production --visibility plaintext
```

4. Build: `eas build --platform ios --profile production`. EAS asks to sign in to Apple and makes the certificates, including the share extension and its app group (`group.com.togetherwego.app`).
5. Send it to TestFlight: `eas submit --platform ios --latest`. In App Store Connect, add testers by email.

The first build takes about 20 minutes. Apple's review for outside testers usually takes a day.

## 4. Commands

| Command | What it does |
|---|---|
| `npm start` | Starts the app for your development build |
| `npm run start:go` | Starts the app for Expo Go |
| `npm run web` | Opens the app in a web browser (good for quick looks, not for final testing) |
| `npm test` | Runs all tests |
| `npm run typecheck` | Checks TypeScript types |
| `npm run lint` | Checks code style |
| `npm run check` | Runs all three checks. **Run this before every commit.** |

## 5. Adding a library

Always use:

```bash
npx expo install <library-name>
```

**Not** `npm install`. `expo install` picks the version that matches our Expo version (SDK 58). Using the wrong version is the most common way to break an Expo app.

## 6. Folder layout

```
together-we-go/
├── src/
│   ├── app/              # Screens. Every file here is a page (Expo Router).
│   ├── components/ui/    # Design system components (Button, Card, ...)
│   ├── theme/            # Colors, spacing, text styles
│   ├── lib/supabase.ts   # Database connection
│   └── types/database.ts # Auto-made types for every table
├── supabase/             # Database tables, security rules, tests
├── design-inspiration/   # Screenshots we like (mood board)
├── docs/                 # Planning docs
├── app.json              # App name, icons, settings
└── eas.json              # Cloud build settings
```

## 7. Claude helpers in this repo

`.claude/settings.json` turns on the official **Expo plugin** for Claude Code, which gives Claude up-to-date Expo skills (animation, design system, router). See section 6 of the [Design Research](06-design-research.md) doc for other recommended skills, like Supabase's official agent skills:

```bash
npx skills add supabase/agent-skills
```

`AGENTS.md` (from the Expo template) tells AI helpers to check the current Expo docs instead of guessing. Expo changes a lot between versions.

## Versions (December 2026)

| Tool | Version |
|---|---|
| Expo SDK | 58 |
| React Native | 0.88 |
| React | 19.3 |
| TypeScript | 6.0 |
| Reanimated | 4.7 |
| Gesture Handler | 3.3 |
| Supabase JS | 2.120 |
