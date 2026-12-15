# Architecture

**Architecture** is the big-picture plan for how the app's parts fit together: what runs on the phone, what runs on the server, and how they talk.

## Tools we chose, and why

| Part | Tool | Why we picked it |
|---|---|---|
| Phone app | **React Native with Expo** | One codebase runs on both iPhone and Android. Expo makes it easy to test on real phones and to add the share sheet. |
| Language | **TypeScript** | It's JavaScript with types. Types catch mistakes (like passing text where a number belongs) before the app runs. |
| Backend | **Supabase** | Gives us login, a real Postgres database, file storage, and live updates in one service. |
| Security | **Row Level Security (RLS)** | The database itself checks who can see each row, so private budgets stay private. |
| Offline / demo | **Local storage (SQLite) + seed data** | The demo works even if the competition Wi-Fi fails. |
| Maps | **react-native-maps** | Uses Apple Maps on iPhone and Google Maps on Android. |
| Tests | **Jest** | The standard test tool for React Native. |

**Why Supabase instead of Firebase?** The PRD says to pick one and explain. Our data is very connected (trips have members, members vote on options, expenses split into shares). That fits a **relational** database like Postgres much better than Firebase's document style. Supabase also lets us write security rules in plain SQL and test them.

## Big picture

```mermaid
flowchart TB
    subgraph Phone[Phone: Expo React Native app]
        direction TB
        UI[Screens<br/>Home, Overview, Inbox, Decide, Plan, Map, Chat, Wallet]
        Comp[Reusable components<br/>TripCard, DecisionCard, VoteBar, StatusChip, MoneyInput]
        State[App state and hooks<br/>useTrip, useVotes, useExpenses]
        Services[Service layer<br/>GroupFit, Decision, Itinerary, Expense, Import]
        Repo[Data layer<br/>one interface, two versions]
        Local[(Local storage<br/>demo data and offline cache)]
        Share[Share extension<br/>receives links from other apps]

        UI --> Comp
        UI --> State
        State --> Services
        Services --> Repo
        Repo --> Local
        Share --> State
    end

    subgraph Cloud[Supabase]
        direction TB
        Auth[Auth<br/>login]
        DB[(Postgres database<br/>with Row Level Security)]
        RT[Realtime<br/>live updates]
        Storage[File storage<br/>photos]
        Edge[Edge Function<br/>link preview]
    end

    Social([TikTok, Instagram, YouTube]) -->|Share button| Share
    Repo -->|HTTPS| Auth
    Repo -->|HTTPS| DB
    RT -->|Live updates| State
    Repo --> Storage
    Repo --> Edge
    Edge -->|Reads public page info| Web([Public web page])
```

## Layers, explained simply

Think of the app like a restaurant.

1. **Screens** are the dining room. They only show things and take orders. They don't do math.
2. **Components** are the plates and menus. We reuse the same ones everywhere, so the app looks consistent. Example: `DecisionCard` is used in the Decision Room and on the Overview.
3. **State and hooks** are the waiters. They carry information between the screens and the kitchen.
4. **Services** are the kitchen. All the real logic lives here:
   - `GroupFitService` finds when everyone is free and a budget range that works.
   - `DecisionService` scores each option and writes the "why" sentence.
   - `ItineraryService` catches overlapping plans and handles backup swaps.
   - `ExpenseService` splits costs and figures out who owes whom.
   - `ImportService` turns a shared link into a saved place.
5. **Data layer** is the pantry. The services ask it for data and don't care where it comes from.

Because services are plain TypeScript with no screen code, **we can test them easily**. That's a big part of our test plan.

## Online mode vs. demo mode

> **Update (Phase 2):** we dropped demo mode. The app always uses real accounts and the Supabase database, so it needs internet. The plan below is kept as a record of the first idea.

The data layer has **two versions** that follow the same rules (the same "interface"):

```mermaid
flowchart LR
    S[Services] --> I{{TripRepository interface}}
    I --> A[SupabaseRepository<br/>real online data]
    I --> B[LocalRepository<br/>seed data, works offline]
```

At competition, if the Wi-Fi is bad, we flip to demo mode and **nothing else in the app changes**. The demo trip (5 friends, 3-day city trip) is loaded from a file inside the app.

## Social media import flow

This is how we earn the Social Media Integration points with a **real working feature**, not just icons.

```mermaid
sequenceDiagram
    actor U as User
    participant T as TikTok or Instagram
    participant S as Our share extension
    participant I as ImportService
    participant E as Link preview function
    participant D as Database

    U->>T: Finds a cool place video
    U->>T: Taps Share, picks Together We Go
    T->>S: Sends the link
    S->>I: New link for trip
    I->>I: Check it's a real link
    I->>E: Get title and picture
    E-->>I: Title, picture (if public)
    I-->>U: Shows a draft place to confirm
    U->>I: Confirms or edits the name
    I->>D: Save place with original link
    D-->>U: Everyone in the trip sees it
```

We only read the public title and picture that the site shares on purpose (called **Open Graph** info). We don't scrape private data, and we always keep the original link.

## How the Decision Room scores options

The PRD asks for scoring that can be explained to judges. Here is the order:

```mermaid
flowchart TD
    A[All options] --> B{Breaks a hard no<br/>or over budget ceiling?}
    B -->|Yes| X[Move to Doesn't fit<br/>and show why]
    B -->|No| C[Score it]
    C --> D[Schedule fit 35%]
    C --> E[Budget fit 25%]
    C --> F[Votes 20%]
    C --> G[Practical: time and travel 10%]
    C --> H[Fairness: variety and must-dos 10%]
    D & E & F & G & H --> J[Total score 0 to 100]
    J --> K[Write the why sentence<br/>and trade-offs]
    K --> L[Group votes or adjusts]
```

These weights are our starting guess, not science. We say that out loud to judges. The app **never** books or decides anything by itself. A person always confirms.

## Security summary

| Topic | What we do |
|---|---|
| Login | Supabase Auth (email link or Apple/Google sign-in). |
| Access rules | Row Level Security on every table. You must be a joined member of a trip to see its data. |
| Private budgets | Only you can read your exact number. The group gets a summary from a locked-down database function. |
| Location | Off by default, time limited, and easy to stop. |
| Secrets | API keys stay in environment files that are never committed to GitHub. |
| Backup | Supabase makes daily database backups. |
| Deleting data | "Leave trip" deletes your private answers. "Delete account" removes your profile. |

## Folder layout (planned)

```
together-we-go/
├── app/                 # Screens (Expo Router)
├── src/
│   ├── components/      # Reusable UI parts
│   ├── services/        # GroupFit, Decision, Itinerary, Expense, Import
│   ├── data/            # SupabaseRepository, LocalRepository, seed demo trip
│   ├── hooks/           # useTrip, useVotes, etc.
│   ├── validation/      # Input rules shared by forms and services
│   └── theme/           # Colors, fonts, spacing
├── supabase/
│   └── migrations/      # Database tables and RLS rules
├── __tests__/           # Jest tests
└── docs/                # These planning docs
```
