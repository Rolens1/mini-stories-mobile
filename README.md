# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

# Mini Stories Mobile App

Mini Stories is a mobile application designed to help users capture their daily moments, compile stories, and reflect on their personal growth. This app is built using React Native and integrates with Supabase for backend services.

## Features

- **Daily Entries**: Users can write a one-liner about their day.
- **Story Compilation**: Compile stories from past entries over a specified number of days.
- **Authentication**: Secure login and logout functionality using Supabase.
- **Past Entries**: View and manage past entries.
- **Responsive Design**: Optimized for mobile devices.

## Technologies Used

- **React Native**: For building the mobile application.
- **Expo**: For development.
- **Supabase**: Backend-as-a-Service for authentication, database, and storage.
- **TypeScript**: For type safety and better developer experience.

## Folder Structure

```
apps/
  mobile/
    app/
      (tabs)/
        LoginScreen.tsx
        TodayScreen.tsx
        StoriesScreen.tsx
        SettingsScreen.tsx
        index.tsx
      _layout.tsx
    assets/
      images/
    lib/
      api.ts
      supabase.ts
    README.md
```

## Setup Instructions

1. **Clone the Repository**:

   ```bash
   git clone https://github.com/Rolens1/mini-stories-mobile.git
   ```

2. **Navigate to the Mobile App Directory**:

   ```bash
   cd apps/mobile
   ```

3. **Install Dependencies**:

   ```bash
   npm install
   ```

4. **Set Up Environment Variables**:
   Create an `.env` file in the directory and add the following:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   EXPO_PUBLIC_SUPABASE_PROJECT_REF=your-project-ref
   ```

5. **Start the Development Server**:
   ```bash
   npx expo start
   ```

## Key Files

- **`app/(tabs)/TodayScreen.tsx`**: Handles daily entries.
- **`app/(tabs)/StoriesScreen.tsx`**: Manages story compilation and viewing.
- **`lib/api.ts`**: Contains API functions for interacting with Supabase.
- **`lib/supabase.ts`**: Configures the Supabase client.

## How to Compile a Story

1. Navigate to the "Stories" tab.
2. Press the "Compile New Story" button.
3. Specify the number of days and confirm.
4. The story will be compiled and available for viewing.

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

---

Happy journaling! 🌟
