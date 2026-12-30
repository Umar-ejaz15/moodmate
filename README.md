# MoodMate

A mood check-in and journal app for Android, built with React Native (Expo SDK 58) and React Three Fiber.

## Features
- 3D character that acts out six moods (great, good, okay, anxious, sad, angry) on a small island whose weather follows the mood. Drag to turn it.
- A pet cat or bunny, six hair styles including hijab
- Daily check-in with strength, tags and a note
- Journal with a calendar (press and hold an entry to delete it)
- 3D graphs: week bars, five-week blocks, mood mix ring
- Guided breathing with a 3D orb
- Choose skin tone, clothes, hair and pet
- Data is stored on the phone in SQLite. No server, no account.

MoodMate is a journal, not a medical tool.

## Run
    npm install
    npx expo start        # scan the QR code with Expo Go
    npm test

## Build the APK
    npx expo prebuild -p android
    cd android && ./gradlew assembleRelease

Needs the Android SDK and JDK 17 or newer. The release build is signed with the debug key:
fine for a class demo, not for the Play Store.

## Layout
- `App.tsx`: fonts, database, tabs
- `src/three/`: character, icons, graphs, breathing orb
- `src/screens/`: the five screens
- `src/db/repo.ts`: SQLite tables
- `assets/icons/`: tab and tag icons rendered from the 3D models (`tools/render.mjs`)
