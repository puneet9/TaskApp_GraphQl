# TaskApp GraphQL Backend

This is the GraphQL backend server for the TaskApp React Native application.

## Features

- **GraphQL API** with Apollo Server
- **User Authentication** with JWT tokens
- **Task Management** (CRUD operations)
- **User Management** (registration, login)
- **CORS enabled** for React Native app

## Technology Stack

- Node.js
- Apollo Server
- GraphQL
- JWT Authentication
- Express.js

## Installation

```bash
cd backend
npm install
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:4000`

## Demo Accounts

For testing purposes, you can use these demo accounts:

- **Email**: demo@example.com | **Password**: demo123
- **Email**: admin@taskapp.com | **Password**: admin123  
- **Email**: test@test.com | **Password**: test123

## GraphQL Playground

Once the server is running, you can access the GraphQL playground at:
`http://localhost:4000`

## API Endpoints

The main GraphQL endpoint is available at:
`http://localhost:4000/graphql`

## Project Structure

```
backend/
├── data.js          # Sample data and authentication logic
├── resolvers.js     # GraphQL resolvers
├── schema.js        # GraphQL schema definitions
├── server.js        # Main server file
└── package.json     # Dependencies and scripts
```

## Integration with React Native App

This backend is designed to work with the TaskApp React Native frontend. Make sure to:

1. Update the GraphQL endpoint in your React Native app to point to this server
2. Use the demo accounts for testing
3. Ensure the server is running when testing the mobile app