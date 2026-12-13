# Test Plan

Testing proves the app works and actually helps people. We test in three ways:

| Type | What it checks | Who or what runs it |
|---|---|---|
| **Unit tests** | One small piece of logic gives the right answer | Jest, automatically |
| **Input validation tests** | The app refuses bad data with a clear message | Jest + manual checks |
| **Usability tests** | Real people can use the app without help | Us, with 5 to 8 classmates |

We also run a **demo checklist** before every practice and the real competition.

---

## 1. Unit tests

A **unit test** feeds a function some input and checks the output. If someone changes the code and breaks it, the test fails right away. Goal: **every service has tests for normal cases, edge cases, and errors.**

### GroupFitService

| ID | Test | Expected result |
|---|---|---|
| GF-01 | 3 people free Sat 11 AM to 6 PM, 1 person free Sat 2 to 6 PM | Best window: Sat 2 to 6 PM, 4 of 4 free |
| GF-02 | Nobody's times overlap | Returns "No shared time yet" and lists the closest windows |
| GF-03 | Budgets $40 to $90, $50 to $80, $60 to $100 | Shared range is $60 to $80 |
| GF-04 | One budget max is below everyone else's min | Returns the range that fits the most people and says "1 person is below this" with no name |
| GF-05 | A member skipped the budget question | They are left out of the budget math, not counted as $0 |
| GF-06 | Interests: food x4, hiking x2, museums x3 | Top 3 in order: food, museums, hiking |
| GF-07 | Privacy: member chose "summary only" | Output contains no exact numbers for that person |

### DecisionService

| ID | Test | Expected result |
|---|---|---|
| DS-01 | Option fits all schedules, budget, and has 4 Yes / 1 Maybe | High score, sentence says "4 of 5 said yes. Inside the group budget." |
| DS-02 | Option breaks someone's hard "no" | Moved to "Doesn't fit," reason shown without the person's name |
| DS-03 | Option costs more than the budget ceiling | Moved to "Doesn't fit," reason: "Over group budget" |
| DS-04 | Two options score 81 and 79 | Marked as a tie, tie breakers offered |
| DS-05 | Spin-the-wheel list | Only includes options with zero "Not for me" votes |
| DS-06 | Ranked choice with 3 options and 5 voters | Correct winner after the lowest option is removed and votes move |
| DS-07 | Weights add to 100% | Score is always between 0 and 100 |
| DS-08 | Option with a soft "rather not" | Still listed, trade-off line mentions it |

### ItineraryService

| ID | Test | Expected result |
|---|---|---|
| IT-01 | Two Confirmed items, same people, 2 to 4 PM and 3 to 5 PM | Overlap error that names both items |
| IT-02 | Same times but different people | No error |
| IT-03 | Confirmed 2 to 4 PM and Backup 2 to 4 PM | No error (backups can overlap) |
| IT-04 | "Use backup" | Backup becomes Confirmed, old one becomes Backup, an update is created |
| IT-05 | Move Flexible item to a day where it overlaps | Move is blocked with a message |
| IT-06 | Item on a day outside the trip dates | Rejected |
| IT-07 | Items ending exactly when the next starts (2 to 4, 4 to 6) | Allowed, not an overlap |

### ExpenseService

| ID | Test | Expected result |
|---|---|---|
| EX-01 | $90 split equally among 3 | $30 each |
| EX-02 | $10 split equally among 3 | $3.34, $3.33, $3.33 (adds to exactly $10.00) |
| EX-03 | $100 split between 2 of 4 members | Only those 2 owe $50, others owe $0 |
| EX-04 | Custom split $60 + $30 on a $100 expense | Rejected: "Shares add up to $90, not $100" |
| EX-05 | A pays $60 for 3, B pays $30 for 3 | Balances: A +$30, B $0, C -$30 |
| EX-06 | Expense marked Estimated | Shown in "Estimated" total, not in "Actual" |
| EX-07 | Status goes Paid to Estimated | Not allowed (statuses only move forward, except by the organizer) |

### ImportService

| ID | Test | Expected result |
|---|---|---|
| IM-01 | TikTok video link | Source type = tiktok, link saved |
| IM-02 | Google Maps link with coordinates | Coordinates filled in |
| IM-03 | Plain text, not a link | Rejected: "That doesn't look like a link" |
| IM-04 | Link preview fails (no internet) | Place saved with link only, user asked to type a name |
| IM-05 | Same link already saved in this trip | Duplicate warning |

**How we run them:** `npm test`. We aim for at least **80% of service code covered by tests**, and we show the coverage report to judges.

---

## 2. Input validation

The FBLA rating sheet gives 5 points for **input validation**. That means the app checks what people type and gives a helpful message instead of crashing or saving bad data. We check in **two places**: in the app (fast feedback) and in the database (a safety net).

| Field | Rule | Bad input we try | Message the user sees |
|---|---|---|---|
| Trip name | 1 to 60 characters | Blank | "Give your trip a name." |
| Trip dates | End on or after start, not in the past | End before start | "End date can't be before the start date." |
| Trip length | 30 days or less | 45 days | "Trips can be up to 30 days." |
| Currency | 3-letter code from our list | "DOLLARS" | Picker only allows real choices |
| Join code | 6 letters or numbers | "abc" | "Codes are 6 characters." |
| Budget | 0 or more, min not above max | Min $100, max $50 | "Your minimum is higher than your maximum." |
| Free time | Inside trip dates, end after start | 6 PM to 2 PM | "End time must be after start time." |
| Place cost | 0 or more | -5 | "Cost can't be negative." |
| Link | Must start with http or https | "hello" | "That doesn't look like a link." |
| Vote | Only joined members, once per option | Non-member tries to vote | Blocked by database. App says "Join this trip to vote." |
| Expense amount | More than 0, at most 2 decimals, under $100,000 | 0, 12.345 | "Enter an amount like 12.50." |
| Expense split | Shares add up to total | $60 + $30 of $100 | "Shares add up to $90, not $100." |
| Itinerary times | No overlap for Confirmed items with same people | Overlapping items | "This overlaps with Harbor Kayak Tour (2 to 4 PM)." |
| Chat message | 1 to 1000 characters | Empty | Send button stays disabled |
| Trip membership | Must be a joined member to see a trip | Open old link after leaving | "You're no longer in this trip." |

**Security test:** We log in as a user who is NOT in a trip and try to read its data directly from the database. The test passes only if the database returns nothing. We also check that one member can never read another member's exact budget.

---

## 3. Usability tests

**Usability testing** means watching real people use the app and seeing where they get stuck. We do it twice: once with an early version and once close to competition, so we can show improvement.

### Setup

- **Who:** 5 to 8 students who did not help build the app.
- **Groups:** Put them in groups of 3 to 5, like real friends planning a trip.
- **Task:** "Plan one Saturday activity for a day trip to [nearby city] with your group."
- **Comparison:** Half the groups do it first in a normal group chat, then in our app. The other half do the opposite order. This way, practice doesn't unfairly help one method.
- **Rules:** We don't help unless they are stuck for more than 2 minutes. We write down where they hesitate.

### What we measure (from PRD Section 10)

| Metric | How we measure it | Goal |
|---|---|---|
| **Decision speed** | Minutes from first idea added to activity chosen | At least 30% faster than group chat |
| **Participation** | % of members who add at least one idea or vote | 90% or more |
| **Schedule fit** | Number of conflicts the app catches before the "trip" | Every planted conflict is caught |
| **Budget clarity** | Can each person say their expected share and what's still an estimate? | 90% answer correctly |
| **Task success** | First-time user joins, votes, and finds the next activity with no help | 80% or more succeed |
| **Trust** | Can they explain what's shared and how to stop location sharing? | 80% or more can |

### Questions we ask after

1. Can you tell what the group has decided versus what is still an idea?
2. Can you find an activity that fits your schedule and budget?
3. Do you understand why the app recommended this option?
4. Can you change your vote or stop sharing information?
5. What would you still send in a separate group chat?
6. On a scale of 1 to 5, how easy was this? (We report the average.)

### What we do with the results

We write down each problem, rate it (High, Medium, Low), fix the High ones, and test again. We keep a simple before-and-after table to show judges.

| Problem found | Severity | Fix | Fixed in round 2? |
|---|---|---|---|
| _(filled in after testing)_ | | | |

---

## 4. Accessibility checks

| Check | How | Pass when |
|---|---|---|
| Screen reader | Turn on VoiceOver (iPhone) and TalkBack (Android), do the demo path | Every button is read with a clear name |
| Contrast | Check colors with a contrast checker | Text is at least 4.5 to 1 |
| Tap size | Inspect buttons | At least 44 by 44 points |
| Color-free status | View app in grayscale | Every status still readable by its word or icon |
| Large text | Set phone text size to largest | Nothing is cut off |

---

## 5. Demo day checklist

Run this before every practice and before judging.

- [ ] App opens with no errors on all demo phones (we can bring up to 3).
- [ ] Phones fully charged (no electricity at the event).
- [ ] Airplane mode on. Demo trip loads. Full hero loop works offline.
- [ ] Demo data matches on every screen (same names, same costs).
- [ ] Share-from-TikTok import works on the phone we will demo it on (and a backup screen recording in case it fails).
- [ ] Each team member knows their part of the 7-minute talk.

---

## 6. Bug tracking

Every bug goes into GitHub Issues with: what happened, steps to make it happen again, what should have happened, and a screenshot. Before the competition, **no open High bugs**.
