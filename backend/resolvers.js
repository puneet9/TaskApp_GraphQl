const { GraphQLError } = require('graphql');
const { auth, db } = require('./data');

// Helper function to throw authentication error
const requireAuth = (user) => {
  if (!user) {
    throw new GraphQLError('You must be authenticated to perform this action.', {
      extensions: {
        code: 'UNAUTHENTICATED',
      },
    });
  }
  return user;
};

const resolvers = {
  Query: {
    // Unauthenticated ping for debugging connectivity
    ping: () => {
      console.log('🔎 ping received');
      return 'pong';
    },
    // Get current user's tasks
    tasks: (_, __, { user }) => {
      const currentUser = requireAuth(user);
      return db.getTasksByUserId(currentUser.id);
    },

    // Get a specific task by ID
    task: (_, { id }, { user }) => {
      const currentUser = requireAuth(user);
      const task = db.getTaskById(id, currentUser.id);
      
      if (!task) {
        throw new GraphQLError('Task not found.', {
          extensions: {
            code: 'NOT_FOUND',
          },
        });
      }
      
      return task;
    },

    // Get current user info
    me: (_, __, { user }) => {
      const currentUser = requireAuth(user);
      return currentUser;
    },
  },

  Mutation: {
    // Authentication
    login: async (_, { email, password }) => {
      console.log('🔑 login attempt for', email);
      const user = auth.authenticateUser(email, password);
      
      if (!user) {
        throw new GraphQLError('Invalid email or password.', {
          extensions: {
            code: 'BAD_USER_INPUT',
          },
        });
      }

      const token = auth.generateToken(user.id);
      
      return {
        token,
        user,
      };
    },

    // Signup - create a new user
    signup: async (_, { email, password, name }) => {
      console.log('🆕 signup attempt for', email);
      // Prevent duplicate emails
      const existing = auth.getUserByEmail(email);
      if (existing) {
        throw new GraphQLError('Email already in use.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const newUser = auth.createUser({ email, password, name });
      const token = auth.generateToken(newUser.id);

      return {
        token,
        user: { id: newUser.id, email: newUser.email, name: newUser.name },
      };
    },

    // Request a password reset token for an email (returns true if processed)
    requestPasswordReset: async (_, { email }) => {
      console.log('🔔 password reset requested for', email);
      const user = auth.getUserByEmail(email);
      if (!user) {
        // Do not reveal whether the email exists — treat as processed
        return true;
      }

      // Generate a short-lived reset token and store it
      const token = auth.generateResetToken(user.id);
      auth.storeResetToken(token, user.id);

      // In a real app we'd email the token; here we log it so devs can inspect
      console.log(`📨 reset token for ${email}: ${token}`);
      return true;
    },

    // Reset password using the token and set new password; return new auth response
    resetPassword: async (_, { token, newPassword }) => {
      console.log('🔁 resetPassword attempt for token', token);
      const entry = auth.getResetEntry(token);
      if (!entry) {
        throw new GraphQLError('Invalid or expired token.', { extensions: { code: 'BAD_USER_INPUT' } });
      }

      // Update the user's password
      const updated = auth.updatePassword(entry.userId, newPassword);
      if (!updated) {
        throw new GraphQLError('Failed to update password.', { extensions: { code: 'INTERNAL_SERVER_ERROR' } });
      }

      // Consume token
      auth.consumeResetToken(token);

      const user = auth.getUserById(entry.userId);
      const authToken = auth.generateToken(user.id);
      return { token: authToken, user };
    },

    // Create a new task
    createTask: (_, { input }, { user }) => {
      console.log('✍️ createTask attempt', { title: input.title });
      const currentUser = requireAuth(user);
      
      if (!input.title || input.title.trim().length === 0) {
        throw new GraphQLError('Task title is required.', {
          extensions: {
            code: 'BAD_USER_INPUT',
          },
        });
      }

      return db.createTask(input, currentUser.id);
    },

    // Update an existing task
    updateTask: (_, { id, input }, { user }) => {
      const currentUser = requireAuth(user);
      
      const updatedTask = db.updateTask(id, input, currentUser.id);
      
      if (!updatedTask) {
        throw new GraphQLError('Task not found or you do not have permission to update it.', {
          extensions: {
            code: 'NOT_FOUND',
          },
        });
      }
      
      return updatedTask;
    },

    // Delete a task
    deleteTask: (_, { id }, { user }) => {
      const currentUser = requireAuth(user);
      
      const deletedTask = db.deleteTask(id, currentUser.id);
      
      if (!deletedTask) {
        throw new GraphQLError('Task not found or you do not have permission to delete it.', {
          extensions: {
            code: 'NOT_FOUND',
          },
        });
      }
      
      return deletedTask;
    },

    // Toggle task completion status
    toggleTask: (_, { id }, { user }) => {
      const currentUser = requireAuth(user);
      
      const toggledTask = db.toggleTask(id, currentUser.id);
      
      if (!toggledTask) {
        throw new GraphQLError('Task not found or you do not have permission to modify it.', {
          extensions: {
            code: 'NOT_FOUND',
          },
        });
      }
      
      return toggledTask;
    },
  },
};

module.exports = resolvers;