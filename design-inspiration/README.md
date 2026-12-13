# Design Inspiration

This folder is our **mood board**: screenshots and pictures of apps and designs we like. We look at them before designing a screen, so our app feels polished instead of thrown together.

## How to add an image

1. Take a screenshot (or save a picture) of something you like.
2. Put it in the folder that matches the screen it inspires (see the table below).
3. Name it like this: `source-what-it-shows.png`
   - Example: `airbnb-wishlist-cards.png`
   - Example: `mobbin-splitwise-balance-screen.png`
   - Use lowercase and dashes. No spaces.
4. Add one line about it to the `NOTES.md` file in that folder (make the file if it doesn't exist yet). Write **what you liked** and **where it came from**:

   ```md
   - `airbnb-wishlist-cards.png`: big photo on top, short title, price under it. Clean. From the Airbnb iPhone app, Dec 2026.
   ```

That note is the important part. "I liked the layout" or "I liked how the vote bar fills up" turns into great material for our presentation to the judges.

## Folders

| Folder | What goes here |
|---|---|
| `onboarding/` | Sign-up, welcome screens, joining with a code |
| `group-fit/` | Surveys, sliders, "when are you free" pickers, group summary charts |
| `decision-room/` | Voting, polls, swipe cards, "we decided!" moments |
| `itinerary/` | Day plans, timelines, drag-to-reorder lists, backup plans |
| `wallet/` | Expense splitting, "who owes who," money input |
| `chat/` | Group chat, pinned messages, linked cards inside chat |
| `map/` | Map pins, place cards, list + map views |
| `social-import/` | Share sheets, link previews, "save from TikTok/Instagram" flows |
| `color-and-type/` | Color palettes, fonts, icon styles we like |
| `motion/` | Screen recordings or GIFs of animations we want to copy the *feel* of |

## Where to find good examples

- **Mobbin** (connected to Claude in this project): real screenshots from top apps. Try searching "group poll," "trip itinerary," "split expense," "onboarding code."
- **Figma Community**: free UI kits and screen ideas.
- **Apple Human Interface Guidelines** and **Material Design 3**: official design rules for iPhone and Android.
- **Apps on your own phone**: Airbnb, Splitwise, Partiful, Google Trips, Wanderlog, and group chats are all good to study.
- **LottieFiles**: free animations (save the link in `motion/NOTES.md`).

For which libraries and tools to use, see [Design Research](../docs/06-design-research.md).

## Rules

- **Inspiration, not copying.** We study *why* a design works, then make our own version. We don't copy another app's logo, art, exact layout, or brand colors. FBLA judges care about original work.
- **Keep the source.** Always write where an image came from, so we can credit it if we show it.
- **Keep files small.** Screenshots are fine. Keep each file under about 2 MB so the repo stays fast. Videos: link to them in `NOTES.md` instead of adding the file.
- **Check accessibility.** If you love a design but its text is light gray on white, note that we'd need darker text to pass the contrast rule.
