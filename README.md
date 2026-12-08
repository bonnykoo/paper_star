# Paper Star

**CAS2201 Introduction to Human-Computer Interaction, Team 05**

Paper Star is a mobile study app designed around the hardest part of studying: getting started. One tap starts a 25-minute Pomodoro, a paper star drops into your jar every 5 minutes, and every session saves itself. There are no streaks, rankings, or lost progress.

## What the prototype does

| Feature | What works |
|---|---|
| **One-tap Start** | The home screen has a single Start button. It shows the next open task from the planner, so there's nothing to decide. |
| **Focus timer** | A 25-minute session with a small star every 5 minutes. The screen stays awake, and the phone buzzes when a star is earned. |
| **Automatic tracking** | Time is counted from the start time, so the session keeps counting if the phone locks or the app closes. It ends and logs itself at 25 minutes. |
| **Stop any time** | Stopping early keeps every star already earned. |
| **Big stars** | Five small stars from one session fold into one big star. |
| **Draw a star to finish** | After a session, trace a star to check off the task, like crossing it out on paper. This step is optional, because the session is already saved. |
| **Jar and shelf** | A jar holds 30 stars (a big star counts as 5). Full jars stay on the shelf. |
| **Private stats** | Minutes for the last 7 days and time spent on each task. |
| **Planner** | Add, check off, and remove tasks, and set a daily goal of 1, 2, or 3 hours. |
| **Friends** | Shows only each friend's current jar, with "Send a star" and a toggle to share your own jar. |
| **Demo speed** | In Planner → Settings, one second counts as one minute, so a full session takes 25 seconds. |

Data is saved on the device.

### Not built yet

- Friends use sample data; there are no accounts or server.
- Google Calendar is not connected.
- The app can't silence notifications by itself; students turn on Do Not Disturb themselves.
- Home screen widgets and the lock-screen timer from the mockup.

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
App.js                     Screen flow and the swipeable home sections
src/theme.js               Colours and session rules (25 min, star every 5 min, 30 per jar)
src/data.js                Saving, jars, and stats
src/components/Star.js     Folded paper star
src/components/Jar.js      Jar filled with stars
src/screens/StartPage.js   Home: one Start button
src/screens/FocusScreen.js Timer and live jar
src/screens/DrawStarScreen.js  Draw a star to check off the task
src/screens/RewardScreen.js    Session summary
src/screens/PlannerPage.js     Tasks, daily goal, settings
src/screens/ShelfPage.js       Jars and stats
src/screens/FriendsPage.js     Friends' current jars
```
