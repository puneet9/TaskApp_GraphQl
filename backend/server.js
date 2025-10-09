const { ApolloServer } = require('@apollo/server');
const { startStandaloneServer } = require('@apollo/server/standalone');

const typeDefs = require('./schema');
const resolvers = require('./resolvers');
const { auth } = require('./data');

async function startServer() {
  // Create Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    // Simple plugin to log incoming operations for easier debugging
    plugins: [
      {
        async requestDidStart(requestContext) {
          const start = Date.now();
          const opName = requestContext.request.operationName || '(unnamed)';
          console.log(`➡️  GraphQL request started: ${opName}`);
          return {
            async willSendResponse(responseContext) {
              const ms = Date.now() - start;
              console.log(`⬅️  GraphQL response sent: ${opName} (${ms}ms)`, {
                errors: responseContext.errors ? responseContext.errors.length : 0,
              });
            },
          };
        },
      },
    ],
  });

  const PORT = process.env.PORT || 4000;

  // Start the standalone server
  const { url } = await startStandaloneServer(server, {
    listen: { port: PORT },
    context: async ({ req }) => {
      // Extract token from Authorization header
      const token = req.headers.authorization?.replace('Bearer ', '') || '';
      
      // Verify token and get user
      let user = null;
      if (token) {
        user = auth.verifyToken(token);
      }

      return {
        user,
      };
    },
  });
  
  console.log(`🚀 Task Manager GraphQL Server ready!`);
  console.log(`📍 Server running at ${url}`);
  console.log(`🎯 GraphQL endpoint: ${url}`);
  console.log('');
  console.log('📋 Demo Accounts:');
  console.log('   Email: demo@example.com | Password: demo123');
  console.log('   Email: admin@taskapp.com | Password: admin123');
  console.log('   Email: test@test.com | Password: test123');
  console.log('');
  console.log('📱 Ready for React Native app connection!');
}

// Error handling
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  process.exit(0);
});

// Start the server
startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});