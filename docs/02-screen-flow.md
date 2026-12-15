# Screen Flow

A **screen flow** is a map of every screen in the app and how you move between them. It helps us make sure no screen is a dead end and that the main path is short.

The diagrams below use **Mermaid**, a way to draw diagrams with text. GitHub turns them into pictures automatically.

## 1. The whole app

The app has a bottom tab bar inside each trip, so people can jump between the main areas with one tap.

```mermaid
flowchart TD
    Launch([Open app]) --> SignIn[Create account or Sign in]
    SignIn --> Home[Home: My Trips]

    Home -->|Create trip| Create[Create Trip form]
    Home -->|Join with code| Join[Join Trip]
    Home -->|Tap a trip card| Overview
    Share([Share from TikTok, Instagram, YouTube]) --> Inbox

    Create --> Invite[Invite friends: code and link]
    Invite --> Overview
    Join --> GroupFit[Group Fit quiz]
    GroupFit --> Overview

    subgraph Trip[Inside a trip - bottom tabs]
        Overview[Trip Overview and Group Snapshot]
        Inbox[Trip Inbox: saved places]
        Decide[Decision Room]
        Plan[Itinerary]
        Map[Map and List]
        More[More menu]
    end

    Overview <--> Inbox
    Overview <--> Decide
    Overview <--> Plan
    Overview <--> Map
    Overview <--> More

    Inbox -->|Add to vote| Decide
    Decide -->|Add to plan| Plan
    Plan -->|Show on map| Map
    Map -->|Add to vote| Decide

    More --> Chat[Trip Chat]
    More --> Budget[Trip Wallet]
    More --> Hub[Trip Hub: today]
    More --> Recap[Trip Recap]
    More --> Settings[Trip Settings and Privacy]
```

**Why 5 tabs?** Phones fit about 5 tabs comfortably. We put the hero features (Overview, Inbox, Decide, Plan, Map) in tabs, and put Chat, Wallet, Hub, Recap, and Settings under "More." Chat also opens from links on any item.

## 2. The hero loop (our main demo)

This is the story we show the judges. Every step uses the same sample trip.

```mermaid
flowchart LR
    A[Create trip] --> B[Friends join]
    B --> C[Group Fit quiz]
    C --> D[Group Snapshot]
    D --> E[Add or import ideas]
    E --> F[Decision Room vote]
    F --> G{Clear winner?}
    G -->|Yes| H[Add to plan as Confirmed]
    G -->|Tie| T[Tie breaker: runoff, ranked, or wheel]
    T --> H
    H --> I[See on map]
    I --> J[Add and split expense]
    J --> K[Rain! Swap to backup]
    K --> L[Everyone gets an update]
```

## 3. Joining a trip

```mermaid
flowchart TD
    Start([Tap invite link or enter code]) --> Check{Is the code valid?}
    Check -->|No| Err[Show: Code not found. Check with your organizer.]
    Err --> Start
    Check -->|Yes| Already{Already a member?}
    Already -->|Yes| Open[Open the trip]
    Already -->|No| Preview[See trip name and who invited you]
    Preview -->|Join| Fit[Group Fit quiz]
    Preview -->|Decline| HomeScreen[Back to Home]
    Fit -->|Finish or skip| Open
```

## 4. Group Fit quiz

Each step can be skipped. Privacy is chosen right on the step.

```mermaid
flowchart LR
    S1[1. When are you free?] --> S2[2. Budget range + privacy choice]
    S2 --> S3[3. Interests]
    S3 --> S4[4. Pace: relaxed or busy]
    S4 --> S5[5. Can't do / rather not]
    S5 --> S6[6. Access needs]
    S6 --> Done[Done: see Group Snapshot]
```

## 5. Decision card life cycle

A **state diagram** shows the different stages one thing goes through.

```mermaid
stateDiagram-v2
    [*] --> Saved: Added to Inbox
    Saved --> Voting: Add to Decision Room
    Voting --> Tied: Top scores too close
    Tied --> Voting: Runoff or ranked vote
    Voting --> Chosen: Organizer locks it in
    Tied --> Chosen: Wheel picks a finalist
    Voting --> Dropped: Group says no
    Chosen --> Confirmed: Goes on itinerary
    Confirmed --> Flexible: Can move
    Flexible --> Confirmed: Locked again
    Confirmed --> Backup: Swapped out
    Backup --> Confirmed: Swapped in
    Confirmed --> Completed: Done on the trip
    Completed --> [*]
```

## 6. Screen list

| # | Screen | Purpose | Main parts |
|---|---|---|---|
| 1 | Home / My Trips | See upcoming, active, and past trips | Trip cards, invite status, next action, Create button |
| 2 | Create Trip | Start a new trip | Name, destination, dates, currency |
| 3 | Join Trip | Enter a code | Code box, trip preview |
| 4 | Group Fit | Private quiz | 6 skippable steps, privacy toggles |
| 5 | Trip Overview | The plan at a glance | Group Snapshot, progress, pinned updates |
| 6 | Trip Inbox | Saved ideas | Paste link, share-to-app, saved list, source link |
| 7 | Decision Room | Vote and decide | Decision cards, votes, "why" text, tie breakers |
| 8 | Itinerary | The agreed plan | Day tabs, time windows, Confirmed/Flexible/Backup labels |
| 9 | Map and List | Where things are | Pins, filters, list view |
| 10 | Trip Chat | Talk | Messages, item tags, pinned updates |
| 11 | Trip Wallet | Money | Category totals, splits, balances, statuses |
| 12 | Trip Hub | Use during the trip | Today's plan, meeting point, location sharing |
| 13 | Recap | After the trip | Highlights, spending summary, memories |
| 14 | Settings and Privacy | Control your data | Roles, what I share, leave trip, delete my data |

## Design rules we follow on every screen

- **One main action per screen**, shown as the biggest button.
- **Never use color alone** to show a status. Always add a word or icon too.
- **Big tap targets**, at least 44 by 44 points.
- **Every action is a few taps.** Voting is one tap. Adding a place is three taps or fewer.
- **Empty screens explain what to do next** (example: "No ideas yet. Paste a link or share one from TikTok.").
