# Together We Go

**A group trip planner that turns group-chat chaos into shared decisions.**

Built for **FBLA Mobile Application Development, 2026–2027**.

> "Everyone gets a say. The plan fits the group. And when plans change, everyone knows."

## The problem

Planning a trip with friends usually happens in a messy group chat. People forget who suggested what, nobody knows when everyone is free, money gets awkward, and the plan falls apart as soon as something changes.

Most travel apps help **one person** make **one plan**. They don't help a **group agree**.

## Our solution

Together We Go helps a group go from scattered ideas to a fair plan, and keeps that plan useful during the trip. Our three main features work as one loop:

1. **Group Fit.** Each person fills out a short private quiz (free times, budget, interests, pace). The app shows a **Group Snapshot**, like "Most of you are free Saturday 11 AM to 6 PM. A budget of $50 to $80 per person works." Nobody's exact budget is shown.
2. **Decision Room.** Every idea becomes a card the group can vote on (Yes, Maybe, Not for me). The app ranks the options and **explains why**, including trade-offs. Ties are broken fairly.
3. **Flex Itinerary.** The winning ideas go on the plan as **Confirmed**, **Flexible**, or **Backup**. If it rains, one tap swaps in the backup and everyone is told.

Around that loop: a shared map, trip chat linked to plans, a trip wallet that splits costs fairly, and **real social media import** (share a TikTok or Instagram post straight into the trip).

## Tech stack

| Part | Tool |
|---|---|
| Mobile app | React Native with Expo (iPhone and Android) |
| Language | TypeScript |
| Backend | Supabase (login, Postgres database, live updates, storage) |
| Security | Row Level Security, so the database only shows you trips you belong to |
| Accounts | Email and password through Supabase Auth; trips sync live between phones |
| Testing | Jest |

## Planning documents

| Document | What's inside |
|---|---|
| [User Stories](docs/01-user-stories.md) | 33 user stories with acceptance criteria and P0/P1/P2 priorities |
| [Screen Flow](docs/02-screen-flow.md) | How every screen connects, plus the main demo path |
| [Database Model (ERD)](docs/03-erd.md) | Every table, how they connect, and the privacy rules |
| [Architecture](docs/04-architecture.md) | How the app is built, the service layer, the import flow, and how scoring works |
| [Test Plan](docs/05-test-plan.md) | Unit tests, input validation, usability testing, and accessibility checks |

## How our docs match the FBLA rating sheet

| Rating sheet area | Points | Where we show it |
|---|---|---|
| Planning Process | 10 | All five docs above: user stories, feature priorities, screen flow, database model, test plan, architecture diagram |
| Components / Architecture | (part of code quality) | [Architecture](docs/04-architecture.md): reusable components and service modules |
| Innovation & Creativity | 5 | Group Fit → Decision Room → Flex Itinerary loop |
| UX Design | 10 | [Screen Flow](docs/02-screen-flow.md) design rules, accessibility checks in [Test Plan](docs/05-test-plan.md) |
| Input Validation | 5 | Validation table in [Test Plan](docs/05-test-plan.md), database rules in [ERD](docs/03-erd.md) |
| Prompt Coverage | 10 | See the table below |
| Social Media Integration | 5 | Share-sheet import flow in [Architecture](docs/04-architecture.md), story US-11 |
| Data Handling & Storage | 5 | Row Level Security in [ERD](docs/03-erd.md), security summary in [Architecture](docs/04-architecture.md) |
| Documentation / Copyright | 5 | This README, plus [Sources and Licenses](docs/13-sources-and-licenses.md) |

### Prompt coverage

| Topic requirement | Feature that covers it |
|---|---|
| Collaboration | Shared Inbox, Decision Room voting |
| Communication | Trip Chat with linked messages, trip updates |
| Scheduling | Group Fit free times, Flex Itinerary, overlap checks |
| Budgeting | Private budgets, group range, Trip Wallet with splits |
| Organization | Saved places with source links, day-by-day plan, map |
| Multi-user trip management | Roles (Organizer, Member, Guest), join codes, member list |

## Project status

- [x] Planning documents
- [x] Project setup (Expo, Supabase, database tables, design system)
- [x] MVP with Liquid Glass screens (see [MVP Guide](docs/09-mvp-guide.md))
- [x] Real accounts and syncing (no demo mode; the app needs internet)
- [x] Social import: Share to Together We Go (needs the real app build, not Expo Go)
- [x] P1 features: duplicate warning, tie-breaker, move to another day, trip recap
- [x] Our own app icon and launch screen
- [x] Phase 4: linked and pinned chat messages, invite links, new join codes, add from screenshot, offline banner, accessibility pass, TestFlight-ready settings
- [x] Demo script and sources list
- [ ] Usability testing, round 1 and round 2 (script ready: [Usability Test](docs/10-usability-test.md))
- [ ] TestFlight (needs a paid Apple Developer account)

## Build documents

| Document | What's inside |
|---|---|
| [Design System](docs/07-design-system.md) | Our colors, text styles, components, and the accessibility rules they follow |
| [Developer Setup](docs/08-dev-setup.md) | How to run the app, and why we use a development build |
| [Database Guide](supabase/README.md) | The live Supabase project, privacy rules, and how to test them |
| [MVP Guide](docs/09-mvp-guide.md) | What works today, how to try it in Expo Go, and known limits |
| [Usability Test](docs/10-usability-test.md) | A 15-minute test script for classmates, with tasks and a notes table |
| [Accessibility Check](docs/11-accessibility-check.md) | VoiceOver, text size, contrast, touch size, and Reduce Motion results for every screen |
| [Demo Script](docs/12-demo-script.md) | The 7-minute competition demo: what to tap, what to say, and the backup plan |
| [Sources and Licenses](docs/13-sources-and-licenses.md) | Every library, icon, and image we use, with its license |
| [Design Inspiration](design-inspiration/README.md) | Our mood board of screenshots, and how to add to it |

## Running the app

```bash
npm install
cp .env.example .env
npm run start:go     # run it in Expo Go (scan the QR code)
npm run check        # types + lint + tests
```

Full steps, including the development build we need for the share sheet, are in [Developer Setup](docs/08-dev-setup.md).

## Credits and copyright

A full list of libraries, icons, images, and map data sources, with their licenses, will be kept in `CREDITS.md`.
