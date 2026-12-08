# Paper Star

**CAS2201 Introduction to Human-Computer Interaction, Team 05**

Paper Star helps students get past the hardest first minutes of studying by shrinking the start to one small task and five minutes, and turns each session into a folded paper star holding a note they can reread to see what they have actually learned.

## What the prototype does (redesign branch)

| Feature | What works |
|---|---|
| **A small start** | Start shows one small, concrete next task. Quick start is 5 minutes, or the student picks 15, 25 or 45 before starting. |
| **15-second minimum** | Stopping before 15 real seconds shows "Too quick to fold a star" with Keep going or Stop anyway; stopping anyway saves nothing. This stops tap-spamming without locking anyone in. |
| **Welcome** | A one-time welcome screen explains the three ideas: start small, fold a star, reread your jars. Reset demo data shows it again. |
| **Add more time** | When time is up, the phone buzzes and offers +5, +10, +15 or +30 minutes, or Stop here. Students can extend as often as they like; an unanswered prompt ends the session after 30 extra minutes. |
| **Automatic tracking** | Time is counted from the start time, so it keeps counting if the phone locks or the app closes. The session is saved before any question is asked. |
| **Note-stars** | Each session folds into one paper star holding a one-line note: "What did you get done?" Suggestions make it one tap, and **Skip for now** skips both questions. |
| **Draw your star** | Each star is folded by tracing it through five points with a finger, or with **Skip drawing** for anyone who can't or doesn't want to draw. For a task session, the student first picks "Finished, check it off" or "Not finished, keep it". |
| **Star papers** | Every 10 stars unlocks a new paper: colours (Sky, Blush, Kraft, Mint) and patterns (Dotted, Striped, Grid). Pick one when folding; your last choice is remembered. Unlocks are never spent or lost. The sample data starts at 9 stars, so the first demo session unlocks one. |
| **Next task** | "What's your next task?" becomes what Start shows next time, so the decision is made at the end of a session, not at the anxious start. |
| **Subject jars** | Each subject has a jar. Tap a jar to unfold its stars and reread every note with its date; tap a star to add or edit its note. Jars quiet for 7+ days are pointed out. Tap **+** to add a new jar. |
| **Next tasks list** | Add, reorder ("Do next") and remove tasks. Each one should be small enough to start in 5 minutes. |
| **Study together** | See who is studying now and join them. No hours, star counts or rankings are shown. |
| **Tab bar** | A bottom tab bar with a line icon and label for each section (Next tasks, Start, Jars, Together). The current tab is filled black. Swiping between sections still works. |
| **Send a star** | On Together, send a friend a gold friend star with a short note (quick picks or up to 60 characters). Each friend can get one star from you every 12 hours. |
| **Receiving a star** | A card on Start says who sent you a star; tap it to unfold the note, then keep it on the **From friends** shelf in Jars. Friend stars don't count toward unlocking papers. The sample data includes one waiting star from Hana. |
| **Settings** | The gear on Start opens Settings: the timer counts up by default or can count down; Demo speed (one second counts as one minute) and Reset demo data. |

Data is saved on the device. The app starts with sample jars, tasks and stars; Settings → Reset demo data restores them.

### Not built yet

- Friends are sample data; there are no accounts or server.
- The app can't silence notifications by itself.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iPhone), or press **W** to open it in a browser.

## Build the Android APK

```bash
npx eas-cli@latest build --platform android --profile preview
```

When the build finishes, open the build page on expo.dev and copy its URL.

## Project structure

```
App.js                        Screen flow and the swipeable home sections
src/theme.js                  Colours and session rules (quick start, lengths, extensions)
src/data.js                   Saving, sample data, jars
src/components/Star.js        Folded paper star
src/components/Jar.js         Jar filled with stars
src/papers.js                 Star papers and the 10-star unlocks
src/screens/StartPage.js      Home: the next task and one Start button
src/screens/FocusScreen.js    Timer, time's-up prompt and extensions
src/components/DrawPad.js     Trace a star to check off a task
src/components/TabBar.js      Bottom tab bar with icons and labels
src/components/SettingsModal.js  Timer direction, demo speed, reset
src/screens/FoldScreen.js     Note, next task, check-off and the folding animation
src/screens/JarsPage.js       Subject jars; tap to unfold notes, + to add a jar
src/screens/PlanPage.js       Next tasks
src/screens/FriendsPage.js    Study together
```
