# Sources and Licenses

This page lists everything in Together We Go that we didn't write ourselves, and the license that lets us use it. It's here to show we follow copyright rules (FBLA rating sheet: Documentation / Copyright).

**Short version:** every library is open source under the MIT, ISC, or Apache 2.0 license. These licenses let anyone use the code for free, including in school projects, as long as the copyright notice stays with it (it does, inside each library's folder). We made our own icon, launch screen, and trip covers. We use no outside photos, music, or fonts.

## Code libraries in the app

| Library | What we use it for | License | Where it's from |
|---|---|---|---|
| `@expo/ui` | Native iOS controls | MIT | https://github.com/expo/expo |
| `@react-native-async-storage/async-storage` | Saves your sign-in and a copy of trips on the phone | MIT | https://github.com/react-native-async-storage/async-storage |
| `@supabase/supabase-js` | Talks to our database and sign-in | MIT | https://github.com/supabase/supabase-js |
| `expo` | The app framework | MIT | https://github.com/expo/expo |
| `expo-blur` | Blurred backgrounds | MIT | https://github.com/expo/expo |
| `expo-clipboard` | Copy the join code, paste links | MIT | https://github.com/expo/expo |
| `expo-constants` | App settings | MIT | https://github.com/expo/expo |
| `expo-dev-client` | Our development build | MIT | https://github.com/expo/expo |
| `expo-font` | Loads system fonts | MIT | https://github.com/expo/expo |
| `expo-glass-effect` | Liquid Glass look | MIT | https://github.com/expo/expo |
| `expo-haptics` | Small vibrations on taps | MIT | https://github.com/expo/expo |
| `expo-image` | Fast images | MIT | https://github.com/expo/expo |
| `expo-image-picker` | Pick a screenshot (US-14) | MIT | https://github.com/expo/expo |
| `expo-linear-gradient` | The sky gradient | MIT | https://github.com/expo/expo |
| `expo-linking` | Invite and reset-password links | MIT | https://github.com/expo/expo |
| `expo-network` | The "You are offline" banner | MIT | https://github.com/expo/expo |
| `expo-router` | Screens and navigation | MIT | https://github.com/expo/expo |
| `expo-share-intent` | Share to Together We Go from other apps (US-11) | MIT | https://github.com/achorein/expo-share-intent |
| `expo-splash-screen` | Launch screen | MIT | https://github.com/expo/expo |
| `expo-calendar` | Add to Calendar (opens the phone's own New Event screen) | MIT | https://github.com/expo/expo |
| `expo-status-bar` | Status bar color | MIT | https://github.com/expo/expo |
| `expo-symbols` | Apple SF Symbols icons | MIT | https://github.com/expo/expo |
| `expo-system-ui` | Background color | MIT | https://github.com/expo/expo |
| `expo-text-extractor` | Reads text in a screenshot on the phone (US-14) | MIT | https://github.com/pchalupa/expo-text-extractor |
| `lucide-react-native` | Icons on Android and the web | ISC | https://github.com/lucide-icons/lucide |
| `react` | User interface library | MIT | https://github.com/react/react |
| `react-dom` | Web version | MIT | https://github.com/react/react |
| `react-native` | Builds the native app | MIT | https://github.com/react/react-native |
| `react-native-gesture-handler` | Swipes and taps | MIT | https://github.com/software-mansion/react-native-gesture-handler |
| `react-native-maps` | The Map tab | MIT | https://github.com/react-native-maps/react-native-maps |
| `react-native-reanimated` | Smooth animations | MIT | https://github.com/software-mansion/react-native-reanimated |
| `react-native-safe-area-context` | Keeps content away from the notch | MIT | https://github.com/appandflow/react-native-safe-area-context |
| `react-native-screens` | Native screens | MIT | https://github.com/software-mansion/react-native-screens |
| `react-native-svg` | Drawings and icons | MIT | https://github.com/software-mansion/react-native-svg |
| `react-native-view-shot` | Turns the plan card into a picture to share | MIT | https://github.com/gre/react-native-view-shot |
| `react-native-url-polyfill` | Lets Supabase read web addresses | MIT | https://github.com/charpeni/react-native-url-polyfill |
| `react-native-web` | Web version | MIT | https://github.com/necolas/react-native-web |
| `react-native-worklets` | Runs animations smoothly | MIT | https://github.com/software-mansion/react-native-reanimated |

## Tools we use to build and test (not inside the app)

| Tool | What it does | License |
|---|---|---|
| Jest, jest-expo | Runs our automated tests | MIT |
| React Native Testing Library | Helps test screens | MIT |
| ESLint, eslint-config-expo | Checks code style | MIT |
| TypeScript | Catches type mistakes before the app runs | Apache 2.0 |
| Xcode, CocoaPods | Builds the iPhone app on a Mac | Apple's Xcode license (free), MIT |

## Services

| Service | What it does | Terms |
|---|---|---|
| Supabase | Our database and sign-in. Stores trips and accounts. | Supabase Terms of Service, free plan |
| Expo | Runs the app during development (Expo Go, tunnels). EAS for TestFlight later. | Expo Terms of Service, free plan |
| Apple Maps (through `react-native-maps`) | The map on the Map tab | Map data © Apple and its data providers, shown on the map itself |
| Open-Meteo (open-meteo.com) | The weather right now at your trip (weather pill, rain or snow effect), the daily forecast on the Plan screen, and finding a city on the map when no places are pinned yet. No API key. | Free for non-commercial use. Data under CC BY 4.0, so we credit "Weather data by Open-Meteo.com". |
| Wikipedia and Wikimedia Commons | The city photo on each trip card. We search Wikipedia for the place and use the page's main picture. No API key. We send a polite app name with each request, as Wikimedia asks. | Each photo has its own free license (for example CC BY 2.0 or CC BY-SA). We show the photographer (when listed) and the license on the card, like "Photo: Wikimedia Commons · CC BY 2.0". |
| RainViewer (rainviewer.com) | Rain radar pictures over the map. No API key. | Free for personal and educational use, up to 100 requests a minute. Radar data comes from national weather services. |

## Icons, images, and fonts

| What | Where it's from | License |
|---|---|---|
| App icon (white map pin, dotted route, cloud, blue sky) | Made by our team for this app, drawn with code | Ours |
| Launch screen pin and Android icon | Made by our team | Ours |
| Trip covers | Made by our team in code: a color gradient with an SF Symbol or Lucide icon on top. Shown when there's no city photo. | Ours, plus the icon licenses below |
| City photos on trip cards | Wikimedia Commons, found through Wikipedia (see Services) | The photo's own license, credited on the card |
| iPhone icons (SF Symbols) | Apple, through `expo-symbols` | Apple lets apps on Apple devices use SF Symbols. We don't change them or use them in our logo. |
| Android and web icons | Lucide (`lucide-react-native`) | ISC |
| Fonts | The phone's own system font (San Francisco on iPhone, Roboto on Android). We don't bundle any font files. | Part of the phone |
| Screenshots in our docs | Taken by us of our own app | Ours |

## Content

- **Place names** in our sample trips (like museums and restaurants in Chicago) are real places. Names of places are facts, so they aren't copyrighted. We don't copy their logos, photos, or reviews.
- **Social media links** that people save stay links to the original post. We never download or copy the video or photo, so the creator keeps it. Tapping the link opens the post in its own app.
- **Screenshots** people pick for "Add from screenshot" are read on the phone and never uploaded or saved. Only the place name they choose is saved.

## How to check this list

Run this in the project folder to see every library's license:

```bash
npx license-checker --production --summary
```

If we add a library, we add it here in the same commit.
