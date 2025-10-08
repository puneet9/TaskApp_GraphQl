# TaskApp - Full Stack GraphQL Task Manager 📋

A complete full-stack task management application built with React Native (Expo) frontend and GraphQL backend.

## 🏗️ Architecture

- **Frontend**: React Native with Expo, TypeScript, GraphQL client
- **Backend**: Node.js, Apollo Server, GraphQL, JWT Authentication
- **Database**: In-memory (easily replaceable with real database)

## 📁 Project Structure

```
TaskApp/
├── app/                 # React Native app (Expo Router)
├── components/          # Reusable UI components
├── src/                # Source code and utilities
├── backend/            # GraphQL backend server
│   ├── server.js       # Apollo Server setup
│   ├── schema.js       # GraphQL schema
│   ├── resolvers.js    # GraphQL resolvers
│   └── data.js         # Sample data & auth
└── README.md           # This file
```

## 🚀 Quick Start

### 1. Install Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd backend
npm install
cd ..
```

### 2. Start the Backend Server

```bash
cd backend
npm run dev  # Development mode with auto-reload
# OR
npm start    # Production mode
```

The GraphQL server will be available at `http://localhost:4000`

### 3. Start the React Native App

```bash
npx expo start
```

Choose your preferred platform:
- [Development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go)

## 🎯 Features

### Frontend (React Native)
- Modern UI with Expo Router navigation
- Task creation, editing, and deletion
- User authentication (login/register)
- Real-time GraphQL integration
- TypeScript support

### Backend (GraphQL)
- Apollo Server with GraphQL playground
- JWT-based authentication
- User management (register, login)
- Task CRUD operations
- CORS enabled for mobile app

## 🧪 Demo Accounts

Use these accounts for testing:
- **Email**: demo@example.com | **Password**: demo123
- **Email**: admin@taskapp.com | **Password**: admin123
- **Email**: test@test.com | **Password**: test123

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
