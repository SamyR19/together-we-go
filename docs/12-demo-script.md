# Demo Script (7 minutes)

This is what to tap and what to say for the FBLA presentation. Practice it out loud with a timer at least three times. The times add up to 7 minutes, which leaves room for questions.

**Two people?** One person taps, the other talks. Switch at the halfway point (after Part 4).

## Before you walk in

- [ ] Phone charged to 100%, Low Power Mode **off**, Do Not Disturb **on**.
- [ ] Screen mirroring tested with the room's projector or a cable to the laptop.
- [ ] Signed in to the **demo account** (your organizer account). A second phone or classmate signed in as a **friend** in the same trip.
- [ ] The trip "Chicago Spring Break" is set up (run `supabase/seed/demo_trip.sql` once with your user id; it's already been run for Samy's account) with: 6+ ideas (one saved from TikTok), most people's Group Fit done, a few votes, 2 days of plan with one backup, 3 expenses, and a few chat messages.
- [ ] One TikTok or Instagram post about a Chicago place saved in your phone's browser, ready to share.
- [ ] One screenshot of a place (a food post works well) saved in Photos.
- [ ] Phone text size set to normal. Know where Settings → Accessibility → Display & Text Size is, in case judges ask.
- [ ] The backup plan (below) is ready.

## The script

### Part 1: The problem (0:00 to 0:45)

**Show:** The Trips home screen with the sky and the trip card.

**Say:** "Planning a group trip usually means a group chat with 300 messages, screenshots nobody can find, and one person who ends up paying for everything. Together We Go puts the ideas, the decision, the plan, and the money in one place. And every choice is fair, because it's based on what the whole group can actually do."

**Hits:** Innovation & Creativity, Prompt Coverage (multi-user trip management).

### Part 2: Join and invite (0:45 to 1:30)

**Tap:** Open the trip → **People** → **Share an invite**. Show the share sheet, then close it.

**Say:** "Every trip gets a 6-character code. The invite has a link that opens the app with the code filled in. Only the organizer can make a new code, and the old one stops working right away. Each person has a role: organizer, member, or guest."

**Hits:** Prompt Coverage (multi-user), Data Handling (roles enforced by the database).

### Part 3: Private Group Fit (1:30 to 2:30)

**Tap:** Trip → **Group Fit**. Scroll through budget, free times, and hard no's.

**Say:** "Here's the part that makes us different. Everyone answers privately: their budget, when they're free, and anything they won't do. Nobody can see anyone else's answers. Not even the organizer. The database itself blocks it, with row-level security, so it's not just hidden on the screen. The group only sees the combined result, like a budget ceiling that works for everyone."

**Hits:** Innovation & Creativity, Data Handling & Storage, Prompt Coverage (budgeting, scheduling).

### Part 4: Save an idea from social media (2:30 to 3:30)

**Tap:** Go to the browser (or TikTok), tap **Share → Together We Go**. Pick the trip, check the name, save. Then open **Add an idea → Add from screenshot** and pick the screenshot. Tap one of the name guesses.

**Say:** "Most trip ideas start on TikTok or Instagram. You can share a post straight into the app, and it keeps the original link. If you only have a screenshot, the phone reads the words on the device itself (nothing is uploaded) and suggests the place name. You always check it before saving. If you save the same place twice, it warns you."

**Hits:** Social Media Integration (a real working import, not just icons), Input Validation (duplicate check, name rules).

### Part 5: Decide fairly (3:30 to 4:45)

**Tap:** Trip → **Ideas**. Point at the scores. Tap **Why this score?** on the top idea. Vote on one idea.

**Say:** "Every idea gets a fit score out of 100: schedule is 35%, budget 25%, votes 20%, time needed 10%, and interests 10%. The app says why each one ranked high. Ideas that break someone's hard no or go over budget are set aside, and nobody sees whose answer did it. If the top ideas are within 5 points, a tie-breaker card lets the group pick a favorite or spin a wheel."

**Hits:** Innovation & Creativity, Prompt Coverage (collaboration), UX Design.

### Part 6: Plan and talk (4:45 to 5:45)

**Tap:** Trip → **Plan**. Tap an item, then **Swap in backup** (or **Move to another day**). Then open **Chat**, long-press a message, and tap **Link to an idea or plan…**. Show the tag.

**Say:** "The plan goes day by day, and it warns you if two things overlap. Each plan can have a backup, like an indoor option if it rains, and swapping it in tells everyone. In the chat, you can link a message to an idea or a plan, so the reason for a decision is right there. The organizer can pin important messages."

**Hits:** Prompt Coverage (scheduling, communication, organization), UX Design.

### Part 7: Money and recap (5:45 to 6:30)

**Tap:** Trip → **Wallet**. Show who owes who. Then **Recap**.

**Say:** "The wallet splits costs and shows the fewest payments to settle up. The app never moves real money; it just keeps track. After the trip, the recap shows what you did, the group favorites, and how you did against the budget."

**Hits:** Prompt Coverage (budgeting), Data Handling.

### Part 8: Built right (6:30 to 7:00)

**Show:** Turn on **Larger Text** in Control Center (if you set it up), or just say it.

**Say:** "We designed for everyone: every button works with VoiceOver, text grows with the phone's text size, all colors pass contrast checks, and animations calm down when Reduce Motion is on. We have 150+ automated tests, and the database checks every input again as a safety net. Thank you. We're happy to take questions."

**Hits:** UX Design (accessibility), Input Validation, Documentation.

## Likely judge questions

| Question | Short answer |
|---|---|
| How do you keep private answers private? | Row-level security in Supabase. A database function only returns the combined group result. (Before competition, test this with two accounts and say so.) |
| What happens with no internet? | A "You're offline" banner shows, and changes don't save until you're back. When the connection returns, the app downloads the latest. |
| Why not live location? | It's a real privacy risk for teens and adds little when the group is together. We chose "On my way" in chat instead. |
| How does the score work? | Five parts with set weights (35/25/20/10/10). The app shows the breakdown for each idea. |
| What did you test? | 150+ unit tests, input validation in the app and the database, and usability tests with classmates (see docs/10). |
| What would you add next? | Push notifications for plan changes and a calendar export. |
| Did you use AI? | Be honest about how you used it, and explain the parts you designed and decided yourselves. |

## Backup plan

Something always goes wrong at a competition. Be ready:

1. **No Wi-Fi in the room.** Turn on your phone's **Personal Hotspot** on a second phone and join it. Test this at home first. The app needs the internet to load trips.
2. **Projector or mirroring fails.** Hold the phone up and walk the judges through it, or hand it to them.
3. **The app or a feature breaks.** Switch to the **screen recording**: record the whole demo once, the night before, with the screen recorder in Control Center. Keep it in Photos and on the laptop.
4. **Running out of time.** Skip Part 7 (Wallet and Recap) and say one sentence about it.
5. **Sign-in trouble.** Sign in before you walk in, and don't sign out. Keep the password written down somewhere private.
