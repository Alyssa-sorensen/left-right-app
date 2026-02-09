# Left or Right?

A cross-platform mobile app that teaches small children to identify left vs. right by raising their hands in front of the camera.

## How It Works

1. The app shows a prompt ("LEFT" or "RIGHT") with a colorful arrow
2. A voice reads the direction out loud
3. The child raises the matching hand
4. The camera detects which hand is raised using ML hand-pose detection
5. The app gives instant visual and audio feedback (correct / try again)
6. After 10 rounds, a score screen shows the results

## Tech Stack

- **React Native + Expo** (TypeScript)
- **Redux Toolkit** for state management
- **React Navigation** for screen routing
- **styled-components** for child-friendly UI
- **TensorFlow.js + MediaPipe Hands** for hand detection
- **expo-speech** for text-to-speech audio prompts

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- A smartphone with the **Expo Go** app installed
  - [Android - Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
  - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)
- Your phone and computer on the same Wi-Fi network

## Setup

```bash
# 1. Clone the repo
git clone https://github.com/Alyssa-sorensen/left-right-app.git
cd left-right-app

# 2. Install dependencies
npm install

# 3. Start the dev server
npx expo start
```

A QR code will appear in your terminal.

- **Android**: Open the Expo Go app and tap "Scan QR Code"
- **iPhone**: Open your Camera app and point it at the QR code

The app will load on your phone.

## Project Structure

```
my-app/
├── App.tsx                        # Root: Redux Provider + Navigator
├── app.json                       # Expo config + camera permissions
├── package.json                   # Dependencies and scripts
└── src/
    ├── types/navigation.ts        # Navigation type definitions
    ├── navigation/AppNavigator.tsx # Home -> Game -> Score stack
    ├── redux/
    │   ├── store.ts               # Redux store setup
    │   ├── promptSlice.ts         # Current direction state
    │   └── scoreSlice.ts          # Score tracking
    ├── components/
    │   ├── CustomButton.tsx       # Reusable styled button
    │   └── FeedbackOverlay.tsx    # Animated correct/incorrect overlay
    ├── screens/
    │   ├── HomeScreen.tsx         # Start screen
    │   ├── GameScreen.tsx         # Camera + prompts + detection + feedback
    │   └── ScoreScreen.tsx        # Final score + replay
    ├── services/
    │   ├── HandDetectionService.ts # TF.js hand-pose-detection (+ mock mode)
    │   └── AudioService.ts        # TTS with speech queue
    └── utils/
        └── PromptGenerator.ts     # Random left/right with switch bias
```

## Development Tips

- To test the UI without the ML model, open `src/services/HandDetectionService.ts` and set `USE_ML_DETECTION = false`. This uses a mock detector that returns random results.
- The app runs 10 rounds by default. Change `TOTAL_ROUNDS` in `GameScreen.tsx` to adjust.
- TTS speech rate and pitch can be tuned in `AudioService.ts`.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npx expo start` | Start dev server (scan QR to run on phone) |
| `npx expo start --web` | Preview in browser (no camera support) |
| `npx expo start --android` | Run on Android emulator (requires Android Studio) |
| `npx expo start --ios` | Run on iOS simulator (requires Xcode on Mac) |
