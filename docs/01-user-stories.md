# User Stories

A **user story** is a short sentence that describes one thing a person wants to do in the app, and why. We write them like this:

> As a **[type of person]**, I want to **[do something]** so that **[I get some benefit]**.

Each story also has **acceptance criteria**. These are simple checks that tell us when the story is really done. If every check passes, the story is finished.

Each story has a **priority**:

| Priority | What it means |
|---|---|
| **P0** | Must work for the competition. If this is missing, the app fails the demo. |
| **P1** | Makes our app stand out. We build these right after P0. |
| **P2** | Nice extras. We only build these if we have time left. |

## Who uses the app

| Role | Who they are | What they can do |
|---|---|---|
| **Organizer** | The person who creates the trip | Everything: edit trip details, invite people, remove content, lock decisions |
| **Member** | A friend who joined the trip | Add ideas, vote, chat, add expenses, edit their own stuff |
| **Invited guest** | Someone with an invite who has not joined yet | See the trip name and who invited them, then join or decline |

---

## Epic 1: Trips and Members (P0)

An **epic** is a group of related stories.

### US-01: Create a trip — P0
As an **organizer**, I want to create a trip with a name, destination, and dates so that my group has one place to plan.

**Acceptance criteria**
- [ ] I can enter a trip name, destination, start date, end date, and currency.
- [ ] The app will not save the trip if the name is empty.
- [ ] The app will not save the trip if the end date is before the start date.
- [ ] After saving, I land on the Trip Overview screen and I am listed as the Organizer.

### US-02: Invite friends with a code or link — P0
As an **organizer**, I want to share a join code or link so that my friends can join the trip in a few taps.

**Acceptance criteria**
- [x] Every trip gets a 6-character join code.
- [x] I can copy the code or send the link using my phone's share sheet.
- [x] Only the organizer can make a new code (which stops the old one from working).

### US-03: Join a trip — P0
As an **invited guest**, I want to join a trip by typing a code or tapping a link so that I can start planning with my friends.

**Acceptance criteria**
- [ ] A correct code adds me to the trip as a Member.
- [ ] A wrong or old code shows a friendly error message, not a crash.
- [ ] If I am already in the trip, the app just opens it instead of adding me twice.

### US-04: See everyone in the trip — P0
As a **member**, I want to see who is in the trip and who has finished Group Fit so that I know who we are still waiting on.

**Acceptance criteria**
- [ ] The member list shows each person's name, role, and a "Group Fit done" check mark.
- [ ] The list updates within a few seconds when someone new joins.

### US-05: Leave a trip and delete my data — P1
As a **member**, I want to leave a trip and remove my private answers so that I stay in control of my information.

**Acceptance criteria**
- [ ] I can tap "Leave trip" and confirm.
- [ ] My availability and budget answers are deleted.
- [ ] Things I added for the group (places, expenses) stay, but show "Former member" as the author.

---

## Epic 2: Group Fit (P0 / P1)

Group Fit is the short private quiz each person fills out when they join.

### US-06: Fill out Group Fit — P0
As a **member**, I want to answer a short quiz about my free times, budget, interests, and pace so that the group can find a plan that works for me.

**Acceptance criteria**
- [ ] The quiz has no more than 6 short steps.
- [ ] I can skip any question.
- [ ] My budget must be a positive number, and the minimum cannot be higher than the maximum.
- [ ] Free time windows must be inside the trip dates.

### US-07: Keep my budget private — P0
As a **member**, I want to choose whether my exact budget is shared, so that I don't feel awkward about money.

**Acceptance criteria**
- [ ] Each answer has a privacy choice: "Share exact" or "Share summary only."
- [ ] Budget is set to "Share summary only" by default.
- [ ] Other members can never see my exact private number anywhere in the app (checked by the database rules, not just hidden on screen).

### US-08: See the Group Snapshot — P0
As a **member**, I want to see a summary of when the group is free and what we can spend so that we stop guessing.

**Acceptance criteria**
- [ ] It shows the time windows when the most people are free (example: "Saturday 11 AM to 6 PM, 5 of 5 free").
- [ ] It shows a shared budget range (example: "$50 to $80 per person").
- [ ] It shows the top 3 shared interests.
- [ ] It updates when someone finishes or changes their quiz.

### US-09: Mark a hard "no" privately — P1
As a **member**, I want to privately flag something I can't do so that the group avoids it without knowing my personal reason.

**Acceptance criteria**
- [ ] I can mark a category or activity as "Can't do" (hard) or "Rather not" (soft).
- [ ] The group sees "1 conflict" on the card, but not my name or reason.

---

## Epic 3: Ideas and Import (P0 / P1 / P2)

### US-10: Add a place by hand — P0
As a **member**, I want to add a place with a name, notes, and cost so that the group can consider it.

**Acceptance criteria**
- [ ] Name is required. Cost must be zero or more.
- [ ] The place shows up in the Trip Inbox for everyone.
- [ ] It shows who added it.

### US-11: Import from a social media share — P1
As a **member**, I want to share a TikTok, Instagram, or YouTube post into the app so that I don't lose places I found online.

**Acceptance criteria**
- [ ] The app appears in my phone's share sheet.
- [ ] The shared link is saved with the original link attached.
- [ ] The app fills in a title and picture from the link when it can.
- [ ] I must confirm or edit the place name before the group sees it.

### US-12: Paste any link — P1
As a **member**, I want to paste a website or Google Maps link so that it becomes a saved place.

**Acceptance criteria**
- [ ] The app checks that the text is a real web link.
- [ ] The original link stays attached to the saved place.

### US-13: Spot duplicates — P1
As a **member**, I want the app to warn me if a place is already saved so that our list stays clean.

**Acceptance criteria**
- [ ] If a new place has the same link or a very similar name, the app asks "Already saved. Add anyway?"

### US-14: Read a place from a screenshot — P2
As a **member**, I want to import a screenshot and have the app guess the place so that I save time.

**Acceptance criteria**
- [x] The app shows its guess and I must confirm it.
- [x] If it can't guess, I can type the name myself.

*Built in Phase 4 with expo-text-extractor (MIT), which uses Apple's on-device Vision text reader. The photo never leaves the phone. It needs the real app build; in Expo Go the button is hidden.*

---

## Epic 4: Decision Room (P0 / P1)

### US-15: Turn a place into a vote — P0
As a **member**, I want to add a saved place to the Decision Room so that the group can vote on it.

**Acceptance criteria**
- [ ] The decision card shows name, cost, how long it takes, category, who suggested it, and a picture or link.
- [ ] I can pick a proposed day and time window.

### US-16: Vote Yes, Maybe, or Not for me — P0
As a **member**, I want to vote in one tap so that I can take part even when I'm busy.

**Acceptance criteria**
- [ ] I can vote Yes, Maybe, or Not for me.
- [ ] I can change my vote at any time until the poll closes.
- [ ] Only trip members can vote, and each member gets one vote per card.

### US-17: See why an option ranks high — P1
As a **member**, I want the app to explain the ranking so that I trust the result.

**Acceptance criteria**
- [ ] Each card shows a plain sentence like "Best fit: 4 of 5 people. Inside the group budget. Works Saturday afternoon."
- [ ] Each card shows at least one trade-off when there is one (example: "1 person prefers something cheaper").
- [ ] Options that break a hard "no" or go over the group's budget ceiling are moved to a "Doesn't fit" section, with the reason shown.

### US-18: Break a tie fairly — P1
As an **organizer**, I want a fair way to break a tie so that we stop arguing.

**Acceptance criteria**
- [ ] If the top two scores are within 5 points, the app offers: runoff vote, ranked choice, or spin the wheel.
- [ ] The wheel only includes options that nobody voted "Not for me" on.

### US-19: Lock in a decision — P0
As an **organizer**, I want to confirm the winning option so that it goes on the itinerary.

**Acceptance criteria**
- [ ] Tapping "Add to plan" creates an itinerary item marked Confirmed.
- [ ] Everyone gets an update in Trip Chat.

---

## Epic 5: Flex Itinerary (P0 / P1)

### US-20: See the plan by day — P0
As a **member**, I want to see each day's plan with time windows so that I know what's next.

**Acceptance criteria**
- [ ] Day tabs across the top, one per trip day.
- [ ] Each item shows a time window (like "2 to 4 PM"), not an exact minute.
- [ ] Each item has a label with both a word and an icon: Confirmed, Flexible, or Backup. (Not color alone, for accessibility.)

### US-21: Catch overlapping plans — P0
As a **member**, I want the app to warn me if two confirmed plans overlap so that we don't double-book.

**Acceptance criteria**
- [ ] The app will not let two Confirmed items overlap on the same day for the same people.
- [ ] The warning names both items.
- [ ] An item's end time must be after its start time.

### US-22: Swap in a backup — P1
As an **organizer**, I want to switch a plan to its backup when something goes wrong so that the day still works.

**Acceptance criteria**
- [ ] I can tap "Use backup." The backup becomes Confirmed and the old item becomes Backup.
- [ ] Everyone in that item gets a notice in Trip Chat.

### US-23: Move an item to another day — P1
As an **organizer**, I want to move a flexible item to another day so that we can handle rain or tired friends.

**Acceptance criteria**
- [ ] The app checks the new spot for overlaps before saving.

---

## Epic 6: Map (P0 / P2)

### US-24: See places on a map or list — P0
As a **member**, I want to see saved and planned places on a map, or as a list, so that I understand where things are.

**Acceptance criteria**
- [ ] Pins are different for Saved vs. Planned places (shape and label, not just color).
- [ ] A List view shows the same places for people who prefer it or use a screen reader.
- [ ] Filters: Today, Saved, In the plan.

### US-25: Share my location for a short time — P2
As a **member**, I want to share my location only for a short time so that friends can find me without me being tracked all day.

**Acceptance criteria**
- [ ] Location sharing is off by default.
- [ ] I choose 15 minutes, 1 hour, or until I stop.
- [ ] A clear banner shows while sharing, with a one-tap "Stop."
- [ ] I can send "On my way" instead, without sharing location.

*Not built, on purpose.* Live location is a real privacy risk for teens (it shows exactly where someone is), it needs background location permission that Apple reviews closely, and it adds little for a group that is already together on the trip. Friends can still type "On my way" in the chat. We'd only add it with parent-approved settings and a time limit.

---

## Epic 7: Trip Wallet (P0 / P1)

### US-26: Add an expense — P0
As a **member**, I want to add what I paid so that the group knows who owes what.

**Acceptance criteria**
- [ ] Amount must be more than 0 and have no more than 2 decimal places.
- [ ] I pick a category (Lodging, Transport, Food, Activities, Shopping, Other).
- [ ] I pick who paid and who took part.
- [ ] Each expense has a status: Estimated, Confirmed, Paid, or Reimbursed.

### US-27: Split costs different ways — P1
As a **member**, I want to split an expense equally, between some people, or by custom amounts, so that it's fair.

**Acceptance criteria**
- [ ] Equal splits handle leftover cents fairly (example: $10 split 3 ways = $3.34, $3.33, $3.33).
- [ ] Custom amounts must add up to exactly the total, or the app won't save.

### US-28: See who owes whom — P0
As a **member**, I want to see a simple balance so that paying back friends isn't awkward.

**Acceptance criteria**
- [ ] I see my total share, what I've paid, and what I owe or am owed.
- [ ] Estimated costs are clearly labeled and kept apart from real ones.
- [ ] The app never says a payment happened unless someone marked it Paid.

---

## Epic 8: Trip Chat (P0 / P1)

### US-29: Chat with the group — P0
As a **member**, I want a group chat inside the trip so that plans and talk stay in one place.

**Acceptance criteria**
- [ ] New messages show up for everyone within a few seconds.
- [ ] Messages can't be empty or over 1,000 characters.

### US-30: Link a message to a plan item — P1
As a **member**, I want to attach a message to an itinerary item, vote, or expense so that the reason for a decision is easy to find later.

**Acceptance criteria**
- [x] A linked message shows a small tag for its item. Tapping the tag opens the item.
- [x] The organizer can pin important messages to the top.

*Built in Phase 4: long-press a message, then "Link to an idea or plan…". The idea card and plan item show the latest linked message.*

---

## Epic 9: Recap (P1)

### US-31: See a trip recap — P1
As a **member**, I want a recap after the trip so that we can remember it and plan better next time.

**Acceptance criteria**
- [ ] Shows completed activities, highlights, and estimated vs. actual spending.
- [ ] Members can add a favorite moment and a "would do differently" note.

---

## Epic 10: Demo and Reliability (P0)

### US-32: Run the demo without internet — P0

> **Dropped (Phase 2):** the team decided the app should always be the real thing, with real accounts and no demo mode. For a bad-Wi-Fi backup, bring a phone hotspot and a screen recording.
As a **presenter**, I want a demo mode with sample data that works offline so that a bad Wi-Fi connection doesn't ruin our presentation.

**Acceptance criteria**
- [ ] A "Demo trip" button loads a sample 3-day city trip with 5 members.
- [ ] The full demo path (Group Fit → Decision Room → Itinerary → Map → Expense → Backup swap) works in airplane mode.
- [ ] Demo data matches across every screen.

### US-33: Use the app with a screen reader — P0
As a **member who uses a screen reader**, I want every button and status to be read aloud clearly so that I can plan like everyone else.

**Acceptance criteria**
- [ ] Every button and icon has a spoken label.
- [ ] Tap targets are at least 44 by 44 points.
- [ ] Text contrast is at least 4.5 to 1.

---

## Priority summary

| Priority | Stories |
|---|---|
| **P0** (must work) | US-01, 02, 03, 04, 06, 07, 08, 10, 15, 16, 19, 20, 21, 24, 26, 28, 29, 32, 33 |
| **P1** (stand out) | US-05, 09, 11, 12, 13, 17, 18, 22, 23, 27, 30, 31 |
| **P2** (extras) | US-14, 25 |

**Note on US-11 (social import):** It is marked P1 for the build order, but the FBLA rating sheet gives 5 points for social media integration and says a working import beats icons that do nothing. So we treat it as **must have before competition**, right after P0.
