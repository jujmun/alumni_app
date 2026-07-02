# Alma Matter

A mobile fundraising app for **students** and **young alumni** — combining GoFundMe-style donation clarity with an Instagram-inspired, image-first browsing experience.

Built with **Expo SDK 57**, **React Native**, **TypeScript**, and **Expo Router**.

## What it does

- **Home** — Full-screen vertical feed of campus campaigns (one per screen)
- **Explore** — Search and filter by category, trending, or urgency
- **Create** — 3-step campaign wizard with photo upload
- **Notifications** — Donations, comments, milestones
- **Profile** — Your campaigns, saved causes, followed societies

All data is stored locally (AsyncStorage) with rich seed content. The architecture is ready to plug in auth, payments, and a real API later.

## Run the app

```bash
npm install
npm run ios      # Build & run on iOS simulator (recommended — includes native modules)
npm start        # Start Metro for an already-installed dev build
npm run android  # Android dev build
```

> **Note:** Use the **Alma Matter** dev client on the simulator, not Expo Go, because the app uses AsyncStorage and image picker natively.

## Project structure

```
src/
  app/
    (tabs)/           # Home, Explore, Create, Notifications, Profile
    campaign/[id].tsx # Campaign detail
    society/[id].tsx  # Society profile
  components/
    feed/             # FeedCard, MediaCarousel
    campaign/         # DonateSheet, ProgressBar, TrustBlock, etc.
    explore/          # FilterChips, ExploreCampaignCard
    social/           # CommentSection
    profile/          # ProfileHeader
    shared/           # AppText, Avatar, ActionButton, Toast
  lib/
    types.ts          # Data models
    seed-data.ts      # Sample campaigns & societies
    app-context.tsx   # Global state + persistence
    api/              # Mock API layer (swap for REST later)
    storage.ts        # AsyncStorage helpers
  constants/
    theme.ts          # Alma Matter design tokens
```

## Architecture notes

- **`AppProvider`** holds campaigns, donations, comments, likes, saves, follows, and notifications. All mutations persist to `@alma-matter/data`.
- **`lib/api/`** exposes thin service functions (`campaignsApi`, `socialApi`, `notificationsApi`) so screens stay decoupled from storage.
- **Future backend:** Replace `loadAppData` / `saveAppData` with API calls; types and screen components stay the same.

## Tech stack

- Expo Router (file-based navigation)
- AsyncStorage (local persistence)
- expo-image + expo-image-picker (media)
- expo-sharing (share campaigns)
- react-native-reanimated (available for future animations)

## License

See [LICENSE](LICENSE).
