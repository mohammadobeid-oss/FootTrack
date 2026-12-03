# FootTrack

**Train Smarter. Play Better.**

FootTrack is a simple Football Training Tracker built as a final Mobile Computing
lab project. It stores training sessions **locally** with SQLite and manages
football drills **in the cloud** with Firebase Firestore. A small independent
camera feature, **Gear Snap**, demonstrates runtime camera permissions.

The app is intentionally small, readable, and easy to explain.

---

## Features

| Tab | What it does | Storage |
| --- | --- | --- |
| **My Records** | Shows every saved training session in a card list | SQLite |
| **Manage Records** | Add, edit and delete training sessions with validation | SQLite |
| **Drill Library** | Add, edit and delete football drills for the signed-in user | Firestore |
| **Dashboard** | Shows Total Training Sessions and Total Training Minutes, plus the Gear Snap camera | SQLite (read-only) |

Additional details:

- Dark sports-themed UI with four bottom tabs.
- Anonymous Firebase Authentication (no login screen).
- Each drill stores an `ownerId` equal to the anonymous user's UID.
- Firestore document IDs are used for update and delete.
- Loading, empty and error states are handled on every data screen.
- Gear Snap only previews a photo. It never touches SQLite or Firestore and
  never uploads an image.

SQLite and Firestore are **not synchronised**. They store different types of
data, as required by the assignment.

---

## Technologies

- React Native 0.88 (JavaScript / JSX only — no TypeScript)
- Expo SDK 58 and Expo Router
- `expo-sqlite` for local training sessions
- Firebase JavaScript SDK 13 (Firestore + Anonymous Authentication)
- `expo-camera` for the Gear Snap permission feature
- React Native `StyleSheet` for all styling

---

## Project structure

```text
FootTrack/
├── app/
│   ├── _layout.jsx              Root layout (providers + Stack)
│   └── (tabs)/
│       ├── _layout.jsx          Four bottom tabs
│       ├── index.jsx            Tab 1 – My Records
│       ├── manage.jsx           Tab 2 – Manage Records (SQLite CRUD)
│       ├── drills.jsx           Tab 3 – Drill Library (Firestore CRUD)
│       └── dashboard.jsx        Tab 4 – Stats + Gear Snap
├── components/                  Small reusable UI pieces
│   ├── AppButton.jsx
│   ├── CardActions.jsx
│   ├── ChipGroup.jsx
│   ├── DrillCard.jsx
│   ├── EmptyState.jsx
│   ├── FormField.jsx
│   ├── MessageBanner.jsx
│   ├── RecordCard.jsx
│   └── Screen.jsx
├── constants/
│   ├── options.js               Training types, positions, badge colours
│   └── theme.js                 Colours, spacing and corner radii
├── context/
│   └── RecordsContext.jsx       Shared SQLite records + statistics
├── database/
│   └── db.js                    All SQLite operations
├── firebase/
│   ├── config.js                ← paste your Firebase config here
│   ├── firebase.js              Firebase app, anonymous auth, Firestore
│   └── drills.js                Firestore CRUD for drills
├── utils/
│   └── date.js                  Date validation and formatting
├── app.json
├── package.json
├── README.md
├── CODE_EXPLANATION.md
└── PRESENTATION_GUIDE.md
```

---

## Requirements

- Node.js 20 or newer and npm.
- An Android phone with the **Expo Go** app installed.
- The phone and computer on the same Wi-Fi network (or use tunnel mode).
- A free Firebase account for the Drill Library.

> Android + Expo Go is the target. The camera feature should be demonstrated on a
> real phone. Use the same Expo SDK version as this project when opening it in
> Expo Go (SDK 58).

---

## Installation

```bash
# 1. Open the project folder
cd FootTrack

# 2. Install JavaScript dependencies
npm install

# 3. Start the Expo development server
npx expo start
```

Then:

- Scan the QR code with **Expo Go** on Android, **or**
- Press `a` in the terminal if an Android emulator is already running.

If the phone cannot reach the computer over the local network:

```bash
npx expo start --tunnel
```

Useful commands:

```bash
npx expo start --clear   # start with a clean Metro cache
npx expo-doctor          # check the project configuration
```

---

## Firebase setup (required for the Drill Library)

The Drill Library shows a friendly "Firebase is not configured yet" card until
these steps are completed. Everything else works without Firebase.

### 1. Create a Firebase project

1. Go to <https://console.firebase.google.com>.
2. Click **Add project**, give it a name such as `FootTrack`, and finish the wizard.

### 2. Enable Anonymous Authentication

1. Open **Build → Authentication**.
2. Click **Get started**.
3. Open the **Sign-in method** tab.
4. Select **Anonymous**, enable it, and save.

### 3. Create a Firestore database

1. Open **Build → Firestore Database**.
2. Click **Create database**.
3. Choose a location close to you.
4. Start in **production mode** (the rules below make the project usable).

### 4. Register a Web App and copy the config

1. Open **Project settings** (the gear icon).
2. Under **Your apps**, click the **Web** icon `</>`.
3. Register an app named `FootTrack Web`. You do **not** need Firebase Hosting.
4. Copy the values from the `firebaseConfig` object shown by Firebase.

### 5. Paste the config into the project

Open `firebase/config.js` and fill in the six values:

```js
export const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
```

Reload the app after saving (press `r` in the Expo terminal).

> These values identify the Firebase project; they are not a secret password.
> For a university lab project, keeping them in `firebase/config.js` is fine.
> Real production apps often use environment variables instead.

### 6. Publish Firestore security rules

In **Firestore Database → Rules**, replace the rules with:

```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /drills/{drillId} {
      // A signed-in user can read and change only their own drills.
      allow read, update, delete:
        if request.auth != null
        && request.auth.uid == resource.data.ownerId;

      // New drills must belong to the signed-in user.
      allow create:
        if request.auth != null
        && request.auth.uid == request.resource.data.ownerId;
    }
  }
}
```

Click **Publish**.

### How the anonymous account behaves

- The first time the Drill Library opens, FootTrack signs in anonymously.
- The anonymous user is saved on the device, so the same UID returns after an
  app restart.
- Drills are visible only to that UID.
- Clearing the app's data (or uninstalling it) creates a new anonymous user.
  Drills created by the old user will no longer be shown.

---

## How to use the app

1. **Manage Records** → fill in the form → **Add Session**.
2. Open **My Records** to see the saved session.
3. Edit or delete a session from **Manage Records**.
4. Open **Dashboard** to see the two statistics update.
5. Press the **Gear Snap** button, allow permission, take a photo, then close
   the preview.
6. Complete the Firebase setup, then use **Drill Library** to add a drill.

The recording sheet is stored in SQLite and survives closing/restarting the app.

---

## Verification performed

Checked in this development environment:

- `npx expo export --platform android` builds the complete Android JavaScript
  bundle successfully.
- `npx expo-doctor` passes **20/20** checks.
- SQLite insert, read, update, delete, statistics and persistence-after-reopen
  were tested with an automated harness; all checks passed.
- Date validation (including impossible dates such as `2026-02-31`) passes.

Requires the physical phone / your Firebase project:

- Visual layout and tab navigation in Expo Go.
- Camera permission dialogs and photo capture.
- Live Firestore operations (the config values are not included in this repo).

A full manual test checklist is in `PRESENTATION_GUIDE.md`.

---

For a beginner-friendly walkthrough of the code, see **CODE_EXPLANATION.md**.
For the demonstration script, see **PRESENTATION_GUIDE.md**.
