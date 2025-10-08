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

    // Create a new task
    createTask: (_, { input }, { user }) => {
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