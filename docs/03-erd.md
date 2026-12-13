# Database Model (ERD)

An **ERD** (Entity Relationship Diagram) shows what data the app saves and how the pieces connect.

- An **entity** is a table, like a sheet in a spreadsheet (example: `trips`).
- A **field** is a column in that table (example: `title`).
- A **primary key (PK)** is the ID that makes each row unique.
- A **foreign key (FK)** is an ID that points to a row in another table. This is how tables connect.

We use **Supabase**, which runs a **Postgres** database. This model comes from Section 7 of our PRD, with a few extra tables so that votes, splits, and itinerary participants are stored cleanly.

## How to read the lines

| Symbol | Meaning |
|---|---|
| `||--o{` | One on the left, zero or more on the right |
| `||--|{` | One on the left, one or more on the right |
| `||--o|` | One on the left, zero or one on the right |

Example: one trip has many members.

## Diagram

```mermaid
erDiagram
    PROFILES ||--o{ TRIP_MEMBERS : "joins as"
    TRIPS ||--|{ TRIP_MEMBERS : "has"
    TRIPS ||--o{ AVAILABILITY : "collects"
    TRIPS ||--o{ PREFERENCES : "collects"
    TRIPS ||--o{ SAVED_PLACES : "stores"
    TRIPS ||--o{ POLLS : "runs"
    TRIPS ||--o{ ITINERARY_ITEMS : "plans"
    TRIPS ||--o{ EXPENSES : "tracks"
    TRIPS ||--o{ MESSAGES : "contains"
    TRIPS ||--o{ TRIP_UPDATES : "posts"

    PROFILES ||--o{ AVAILABILITY : "sets"
    PROFILES ||--o{ PREFERENCES : "sets"
    PROFILES ||--o{ SAVED_PLACES : "submits"
    PROFILES ||--o{ VOTES : "casts"
    PROFILES ||--o{ EXPENSES : "pays"
    PROFILES ||--o{ EXPENSE_SHARES : "owes"
    PROFILES ||--o{ MESSAGES : "sends"

    POLLS ||--|{ POLL_OPTIONS : "offers"
    SAVED_PLACES ||--o{ POLL_OPTIONS : "appears in"
    POLL_OPTIONS ||--o{ VOTES : "receives"

    SAVED_PLACES ||--o{ ITINERARY_ITEMS : "scheduled as"
    ITINERARY_ITEMS ||--o{ ITINERARY_PARTICIPANTS : "includes"
    PROFILES ||--o{ ITINERARY_PARTICIPANTS : "attends"
    ITINERARY_ITEMS ||--o| ITINERARY_ITEMS : "backup for"

    EXPENSES ||--|{ EXPENSE_SHARES : "split into"

    PROFILES {
        uuid id PK "same as login user id"
        text display_name
        text avatar_url
        timestamptz created_at
    }

    TRIPS {
        uuid id PK
        text title
        text destination
        date start_date
        date end_date
        uuid owner_id FK
        text currency "3 letters, like USD"
        text join_code "6 characters, unique"
        timestamptz created_at
    }

    TRIP_MEMBERS {
        uuid trip_id PK,FK
        uuid user_id PK,FK
        text role "organizer, member, guest"
        text join_status "invited, joined, left"
        jsonb privacy_settings
        boolean group_fit_done
        timestamptz joined_at
    }

    AVAILABILITY {
        uuid id PK
        uuid trip_id FK
        uuid user_id FK
        timestamptz window_start
        timestamptz window_end
        text visibility "exact or summary"
    }

    PREFERENCES {
        uuid trip_id PK,FK
        uuid user_id PK,FK
        numeric budget_min
        numeric budget_max
        text budget_visibility "exact or summary"
        jsonb interests "list of tags"
        text pace "relaxed, balanced, busy"
        jsonb hard_nos "private"
        jsonb soft_nos "private"
        text access_needs "private"
    }

    SAVED_PLACES {
        uuid id PK
        uuid trip_id FK
        uuid submitted_by FK
        text name
        text address
        float lat
        float lng
        text source_url "original link"
        text source_type "manual, link, tiktok, instagram, youtube, maps"
        text image_url
        numeric est_cost_per_person
        int est_duration_min
        text category
        jsonb tags
        text notes
        boolean confirmed_by_user
    }

    POLLS {
        uuid id PK
        uuid trip_id FK
        text title
        text method "simple, runoff, ranked, wheel"
        text status "open, tied, closed"
        uuid created_by FK
        timestamptz closes_at
    }

    POLL_OPTIONS {
        uuid id PK
        uuid poll_id FK
        uuid place_id FK
        timestamptz proposed_start
        timestamptz proposed_end
        numeric fit_score "0 to 100"
        text fit_explanation
    }

    VOTES {
        uuid option_id PK,FK
        uuid user_id PK,FK
        text choice "yes, maybe, no"
        int rank "for ranked choice"
        boolean conflict_flag
        timestamptz updated_at
    }

    ITINERARY_ITEMS {
        uuid id PK
        uuid trip_id FK
        uuid place_id FK
        date day
        timestamptz window_start
        timestamptz window_end
        text status "confirmed, flexible, backup, completed"
        uuid backup_for_id FK
        text notes
    }

    ITINERARY_PARTICIPANTS {
        uuid item_id PK,FK
        uuid user_id PK,FK
    }

    EXPENSES {
        uuid id PK
        uuid trip_id FK
        uuid payer_id FK
        text title
        numeric amount
        text category "lodging, transport, food, activities, shopping, other"
        text split_type "equal, selected, custom, individual"
        text status "estimated, confirmed, paid, reimbursed"
        uuid linked_item_id FK
        timestamptz created_at
    }

    EXPENSE_SHARES {
        uuid expense_id PK,FK
        uuid user_id PK,FK
        numeric amount
        boolean settled
    }

    MESSAGES {
        uuid id PK
        uuid trip_id FK
        uuid sender_id FK
        text body "1 to 1000 characters"
        text linked_type "item, poll, expense, place"
        uuid linked_id
        boolean pinned
        timestamptz created_at
    }

    TRIP_UPDATES {
        uuid id PK
        uuid trip_id FK
        text kind "decision, backup_swap, time_change, new_member"
        text summary
        uuid related_id
        timestamptz created_at
    }
```

## Table guide (plain English)

| Table | What it holds |
|---|---|
| `profiles` | Each person's display name and picture. |
| `trips` | One row per trip: name, place, dates, money type, join code. |
| `trip_members` | Who is in which trip, and their role. This table is the key to security: you can only see a trip's data if you have a row here. |
| `availability` | Each person's free time windows for a trip. |
| `preferences` | Each person's budget, interests, pace, and private "no" list. |
| `saved_places` | Ideas the group has saved, with the original link kept. |
| `polls` / `poll_options` / `votes` | The Decision Room. A poll has options. Each option is a saved place with a proposed time. Each member votes once per option. |
| `itinerary_items` | The plan. Each item has a time window and a status. `backup_for_id` links a backup to the plan it replaces. |
| `itinerary_participants` | Who is going to each item (not everyone has to go to everything). |
| `expenses` / `expense_shares` | The Trip Wallet. One expense is split into shares, one per person. |
| `messages` | Trip Chat. A message can be linked to an item, poll, expense, or place. |
| `trip_updates` | Automatic notices like "Kayak tour moved to backup." |

## Rules the database enforces

These are called **constraints**. The database itself refuses bad data, even if the app has a bug.

| Rule | Where |
|---|---|
| `end_date` must be on or after `start_date` | `trips` |
| `join_code` must be unique | `trips` |
| `window_end` must be after `window_start` | `availability`, `itinerary_items`, `poll_options` |
| `budget_min` must be 0 or more, and not more than `budget_max` | `preferences` |
| `amount` must be more than 0 | `expenses` |
| Shares for an expense must add up to the expense amount | checked by a database function when saving |
| One vote per person per option | primary key on (`option_id`, `user_id`) |
| `choice` must be yes, maybe, or no | `votes` |
| `status` must be one of the allowed words | `itinerary_items`, `expenses`, `polls` |
| Message body is 1 to 1000 characters | `messages` |

## Privacy and security (Row Level Security)

**Row Level Security (RLS)** is a Supabase feature. It means the database checks every request and only returns rows you're allowed to see. Even if someone hacked the app's code, the database would still say no.

Our main rules:

1. **Members only.** You can read a trip's rows only if you're in `trip_members` for that trip with status `joined`.
2. **Your private answers are yours.** In `preferences`, the exact budget and the "no" lists can only be read by the person who wrote them. Other members get the group summary through a secure database function that only returns totals and ranges, never one person's numbers.
3. **Edit your own stuff.** You can edit or delete your own votes, messages, and saved places. Organizers can also remove any content in their trip.
4. **Only organizers** can change trip details, make a new join code, or remove members.
