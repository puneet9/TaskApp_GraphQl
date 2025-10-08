const { gql } = require('graphql-tag');

const typeDefs = gql`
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
    # Get current user's tasks
    tasks: [Task!]!
    
    # Get a specific task by ID
    task(id: ID!): Task
    
    # Get current user info
    me: User
  }

  type Mutation {
    # Authentication
    login(email: String!, password: String!): AuthResponse!
    
    # Task management
    createTask(input: CreateTaskInput!): Task!
    updateTask(id: ID!, input: UpdateTaskInput!): Task!
    deleteTask(id: ID!): Task!
    toggleTask(id: ID!): Task!
  }
`;

module.exports = typeDefs;