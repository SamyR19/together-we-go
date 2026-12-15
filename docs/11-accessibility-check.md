# Accessibility Check (Phase 4)

This page shows how we checked that everyone can use Together We Go, including people who use VoiceOver (the iPhone screen reader), very large text, or Reduce Motion. It goes with the accessibility goals in the [Test Plan](05-test-plan.md) and story US-33.

## How we checked

1. **Code review of every screen.** A script found every button in the app and checked that it has a role (like "button") and a spoken name. The only buttons it flagged were the chat bubble, which VoiceOver reads as part of the whole message, and "Why this score?", which speaks its own text. Both are fine.
2. **Automated color tests.** `src/theme/__tests__/contrast.test.ts` checks every text color against the background it sits on, in light and dark mode. 56 tests, all pass.
3. **The simulator at the largest text size.** We set the iPhone simulator to the biggest accessibility text size and went through every screen we could reach without an account.
4. **Unit tests** for the new features (`phase4.test.ts`), so the logic behind the screens can't break without us noticing.

## Results

✅ = checked and passes. 🔧 = we found a problem and fixed it. ⏳ = still needs a check on a real phone (see the bottom of this page).

| Check | Rule we follow | Result |
|---|---|---|
| Spoken names | Every button, link, and input has a clear name, like "Send message" or "Open idea: Pier 39" | ✅ Code review, all screens |
| Roles | Buttons say "button," links say "link," titles say "heading" | ✅ Headings get the role on their own through `AppText` |
| Chat messages | Each message is read as one item: who, when, the text, and if it's pinned or linked | ✅ New in Phase 4. VoiceOver users get "Actions" (swipe up or down) for Link, Pin, Copy, and Open link, since they can't long-press |
| Live updates | Errors, "You're offline," and screenshot guesses are announced without moving focus | ✅ Uses live regions |
| Focus order | Top to bottom, left to right, the same as the screen | ✅ We use no custom focus order, so iOS follows the layout |
| Touch size | Every tap target is at least 44 by 44 points | ✅ Buttons are 48+ tall, rows 56, chips 44. Small icons have extra tap space around them (`hitSlop`) |
| Large text | Text grows with the phone's text size, up to 200%, without being cut off | 🔧 The welcome slides ran under the Continue button at the biggest size. Now they scroll, and the decoration cards hide when text is very large. Every other screen we could reach already scrolls |
| Color contrast | Text is at least 4.5:1 against its background; icons and borders at least 3:1 | 🔧 Blue and orange text on gray cards were 4.49 and 4.28. We changed the gray card and the orange a little. Now all pass |
| Not color alone | Status is always a word too ("Confirmed," "Backup," "Time conflict"), not only a color | ✅ |
| Reduce Motion | Animations turn off or shrink when Reduce Motion is on | ✅ The welcome slides, button press, trip card, and tie-breaker wheel all check it. The wheel jumps straight to the result |
| Dark mode | Every color has a dark version that also passes contrast | ✅ Contrast tests run on both |
| Haptics | Vibrations are extra, never the only signal | ✅ |

## Why text stops at 200%

iPhone text can grow to about 310% at the largest setting. We let it grow to 200%, which is what the accessibility guidelines (WCAG 1.4.4) ask for. Past that, buttons and labels would wrap into single letters and become harder to read, not easier. Screens scroll, so nothing is lost.

## Still to check on a real iPhone (⏳)

We couldn't test these on the simulator, because most screens need an account and we didn't make test accounts:

- [ ] Turn on VoiceOver (Settings → Accessibility → VoiceOver) and do the demo path: open a trip, vote, add to the plan, send and link a chat message, open the recap.
- [ ] Set the largest text size and look at Ideas, Plan, Wallet, Chat, and Recap.
- [ ] Turn on Reduce Motion and spin the tie-breaker wheel.
- [ ] Run Xcode's **Accessibility Inspector** (Xcode → Open Developer Tool) → **Audit** on each main screen, and fix anything it lists.

Write what you find in the table above, with the date.
