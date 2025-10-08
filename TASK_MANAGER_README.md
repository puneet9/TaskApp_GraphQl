# Task Manager React Native App

A fully functional React Native app with GraphQL backend integration, featuring user authentication and task management capabilities.

## 🚀 Features

- **User Authentication**: Login with GraphQL mutations
- **Task Management**: Create, read, update, and delete tasks
- **Real-time Updates**: Apollo Client for efficient data fetching
- **Modern UI**: Clean, responsive design with Expo Vector Icons
- **Error Handling**: Comprehensive error states and user feedback
- **Offline Storage**: JWT token storage with AsyncStorage

## 📱 Screenshots

The app includes:
- **Login Screen**: Email/password authentication with demo credentials
- **Home Screen**: Task list with add, toggle, and delete functionality
- **Add Task Modal**: Create new tasks with title and description

## 🛠️ Technology Stack

- **Frontend**: React Native (Expo)
- **State Management**: React Context + Apollo Client
- **GraphQL Client**: Apollo Client
- **Navigation**: Expo Router
- **Icons**: Expo Vector Icons
- **Storage**: AsyncStorage
- **Language**: TypeScript

## 📦 Installation

1. **Clone and install dependencies** (already done):
   ```bash
   cd taskApp
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm start
   ```

3. **Run on Android**:
   ```bash
   npm run android
   ```

## 🔧 GraphQL Backend Setup

This app requires a GraphQL backend server. Here's a simple Node.js/Apollo Server example:

### Quick Backend Setup

1. **Create a new directory for your backend**:
   ```bash
   mkdir task-manager-backend
   cd task-manager-backend
   npm init -y
   ```

2. **Install dependencies**:
   ```bash
   npm install apollo-server-express express graphql jsonwebtoken bcryptjs
   npm install -D @types/node nodemon typescript
   ```

3. **Create a basic GraphQL schema** (`schema.js`):
   ```javascript
   const { gql } = require('apollo-server-express');

   const typeDefs = gql\`
     type User {
       id: ID!
       email: String!
       name: String!
     }

     type Task {
       id: ID!
       title: String!
       description: String
       completed: Boolean!
       createdAt: String!
       updatedAt: String!
       userId: String!
     }

     type AuthResponse {
       token: String!
       user: User!
     }

     input CreateTaskInput {
       title: String!
       description: String
     }

     input UpdateTaskInput {
       title: String
       description: String
       completed: Boolean
     }

     type Query {
       tasks: [Task!]!
       task(id: ID!): Task
     }

     type Mutation {
       login(email: String!, password: String!): AuthResponse!
       createTask(input: CreateTaskInput!): Task!
       updateTask(id: ID!, input: UpdateTaskInput!): Task!
       deleteTask(id: ID!): Task!
       toggleTask(id: ID!): Task!
     }
   \`;

   module.exports = typeDefs;
   ```

4. **Create resolvers** (`resolvers.js`):
   ```javascript
   const jwt = require('jsonwebtoken');
   
   // In-memory data (use a real database in production)
   let users = [
     { id: '1', email: 'demo@example.com', name: 'Demo User', password: 'demo123' }
   ];
   let tasks = [];

   const resolvers = {
     Query: {
       tasks: (_, __, { user }) => {
         if (!user) throw new Error('Not authenticated');
         return tasks.filter(task => task.userId === user.id);
       },
       task: (_, { id }, { user }) => {
         if (!user) throw new Error('Not authenticated');
         return tasks.find(task => task.id === id && task.userId === user.id);
       },
     },
     Mutation: {
       login: async (_, { email, password }) => {
         const user = users.find(u => u.email === email && u.password === password);
         if (!user) throw new Error('Invalid credentials');
         
         const token = jwt.sign({ userId: user.id }, 'your-secret-key');
         return { token, user: { id: user.id, email: user.email, name: user.name } };
       },
       createTask: (_, { input }, { user }) => {
         if (!user) throw new Error('Not authenticated');
         
         const task = {
           id: String(tasks.length + 1),
           ...input,
           completed: false,
           createdAt: new Date().toISOString(),
           updatedAt: new Date().toISOString(),
           userId: user.id
         };
         tasks.push(task);
         return task;
       },
       toggleTask: (_, { id }, { user }) => {
         if (!user) throw new Error('Not authenticated');
         
         const task = tasks.find(t => t.id === id && t.userId === user.id);
         if (!task) throw new Error('Task not found');
         
         task.completed = !task.completed;
         task.updatedAt = new Date().toISOString();
         return task;
       },
       deleteTask: (_, { id }, { user }) => {
         if (!user) throw new Error('Not authenticated');
         
         const taskIndex = tasks.findIndex(t => t.id === id && t.userId === user.id);
         if (taskIndex === -1) throw new Error('Task not found');
         
         return tasks.splice(taskIndex, 1)[0];
       },
     },
   };

   module.exports = resolvers;
   ```

5. **Create server** (`server.js`):
   ```javascript
   const express = require('express');
   const { ApolloServer } = require('apollo-server-express');
   const jwt = require('jsonwebtoken');
   const typeDefs = require('./schema');
   const resolvers = require('./resolvers');

   async function startServer() {
     const app = express();
     
     const server = new ApolloServer({
       typeDefs,
       resolvers,
       context: ({ req }) => {
         const token = req.headers.authorization?.replace('Bearer ', '');
         let user = null;
         
         if (token) {
           try {
             const decoded = jwt.verify(token, 'your-secret-key');
             user = { id: decoded.userId };
           } catch (error) {
             console.log('Invalid token');
           }
         }
         
         return { user };
       },
     });

     await server.start();
     server.applyMiddleware({ app });

     const PORT = 4000;
     app.listen(PORT, () => {
       console.log(\`🚀 Server ready at http://localhost:\${PORT}\${server.graphqlPath}\`);
     });
   }

   startServer();
   ```

6. **Add to package.json**:
   ```json
   {
     "scripts": {
       "start": "node server.js",
       "dev": "nodemon server.js"
     }
   }
   ```

7. **Start the backend server**:
   ```bash
   npm run dev
   ```

## 📱 Running the App

1. **Make sure your GraphQL server is running** on `http://localhost:4000`

2. **Start the React Native app**:
   ```bash
   npm start
   ```

3. **Use demo credentials**:
   - Email: `demo@example.com`
   - Password: `demo123`

4. **Or tap "Use Demo Credentials"** to auto-fill the login form

## 🔑 Key Features Implemented

### Authentication
- JWT token-based authentication
- Secure token storage with AsyncStorage
- Auto-login on app restart
- Logout functionality

### Task Management
- Create tasks with title and description
- Toggle task completion status
- Delete tasks with confirmation
- Real-time task list updates
- Pull-to-refresh functionality

### UI/UX
- Clean, modern Material Design-inspired interface
- Loading states and error handling
- Keyboard-aware forms
- Smooth animations and transitions

## 📁 Project Structure

```
taskApp/
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── TaskItem.tsx     # Individual task display
│   │   └── AddTaskModal.tsx # Task creation modal
│   ├── screens/             # Screen components
│   │   ├── LoginScreen.tsx  # Authentication screen
│   │   └── HomeScreen.tsx   # Main task management screen
│   ├── context/             # React Context providers
│   │   └── AuthContext.tsx  # Authentication state management
│   ├── graphql/             # GraphQL setup
│   │   ├── client.ts        # Apollo Client configuration
│   │   └── queries.ts       # GraphQL queries and mutations
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts         # App-wide type definitions
│   └── utils/               # Utility functions
├── app/                     # Expo Router pages
│   ├── _layout.tsx         # Root layout with providers
│   ├── index.tsx           # Initial routing logic
│   ├── login.tsx           # Login route
│   └── home.tsx            # Home route
└── assets/                 # Images, fonts, etc.
```

## 🚀 Next Steps

To extend this app, consider adding:

- **User Registration**: Sign up functionality
- **Task Categories**: Organize tasks by category
- **Due Dates**: Add deadlines to tasks
- **Push Notifications**: Remind users of pending tasks
- **Offline Sync**: Work offline with sync when online
- **Task Sharing**: Collaborate on tasks with other users
- **Dark Mode**: Theme switching
- **Task Search**: Find tasks quickly

## 🐛 Troubleshooting

### Common Issues

1. **"Network request failed"**:
   - Ensure your GraphQL server is running on `localhost:4000`
   - Check that your computer's firewall allows connections

2. **"Authentication error"**:
   - Try logging out and logging back in
   - Use the demo credentials provided

3. **App crashes on startup**:
   - Clear the app data: `npx expo start --clear`
   - Ensure all dependencies are installed

### Development Tips

- Use **Expo DevTools** for debugging
- Check **Metro bundler** logs for build errors
- Use **Flipper** or **React Native Debugger** for advanced debugging
- Test on both Android and iOS for cross-platform compatibility

## 📝 License

This is a demo application created for educational purposes.

---

**Happy Coding!** 🎉