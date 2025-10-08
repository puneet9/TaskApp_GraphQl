const jwt = require('jsonwebtoken');

// Secret key for JWT (in production, use environment variables)
const JWT_SECRET = 'your-super-secret-jwt-key-change-in-production';

// In-memory data store (in production, use a real database)
const users = [
  { 
    id: '1', 
    email: 'demo@example.com', 
    name: 'Demo User', 
    password: 'demo123' // In production, hash passwords!
  },
  { 
    id: '2', 
    email: 'admin@taskapp.com', 
    name: 'Admin User', 
    password: 'admin123' 
  },
  { 
    id: '3', 
    email: 'test@test.com', 
    name: 'Test User', 
    password: 'test123' 
  }
];

let tasks = [
  {
    id: '1',
    title: 'Welcome to Task Manager!',
    description: 'This is your first task. Try marking it as complete!',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userId: '1'
  },
  {
    id: '2',
    title: 'Learn React Native',
    description: 'Build awesome mobile apps with React Native and GraphQL',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userId: '1'
  },
  {
    id: '3',
    title: 'Set up GraphQL backend',
    description: 'Configure Apollo Server with authentication',
    completed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userId: '1'
  }
];

// Task ID counter for generating unique IDs
let taskIdCounter = tasks.length + 1;

// Authentication utilities
const auth = {
  // Generate JWT token
  generateToken: (userId) => {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
  },

  // Verify JWT token and return user
  verifyToken: (token) => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = users.find(u => u.id === decoded.userId);
      return user ? { id: user.id, email: user.email, name: user.name } : null;
    } catch (error) {
      return null;
    }
  },

  // Authenticate user with email and password
  authenticateUser: (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    return user ? { id: user.id, email: user.email, name: user.name } : null;
  }
};

// Data access functions
const db = {
  // Users
  getUserById: (id) => {
    const user = users.find(u => u.id === id);
    return user ? { id: user.id, email: user.email, name: user.name } : null;
  },

  // Tasks
  getTasksByUserId: (userId) => {
    return tasks.filter(task => task.userId === userId);
  },

  getTaskById: (id, userId) => {
    return tasks.find(task => task.id === id && task.userId === userId);
  },

  createTask: (input, userId) => {
    const newTask = {
      id: taskIdCounter.toString(),
      title: input.title,
      description: input.description || null,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId
    };
    
    tasks.push(newTask);
    taskIdCounter++;
    return newTask;
  },

  updateTask: (id, input, userId) => {
    const taskIndex = tasks.findIndex(task => task.id === id && task.userId === userId);
    if (taskIndex === -1) return null;

    const updatedTask = {
      ...tasks[taskIndex],
      ...input,
      updatedAt: new Date().toISOString()
    };

    tasks[taskIndex] = updatedTask;
    return updatedTask;
  },

  deleteTask: (id, userId) => {
    const taskIndex = tasks.findIndex(task => task.id === id && task.userId === userId);
    if (taskIndex === -1) return null;

    const deletedTask = tasks[taskIndex];
    tasks.splice(taskIndex, 1);
    return deletedTask;
  },

  toggleTask: (id, userId) => {
    const taskIndex = tasks.findIndex(task => task.id === id && task.userId === userId);
    if (taskIndex === -1) return null;

    const task = tasks[taskIndex];
    const updatedTask = {
      ...task,
      completed: !task.completed,
      updatedAt: new Date().toISOString()
    };

    tasks[taskIndex] = updatedTask;
    return updatedTask;
  }
};

module.exports = { auth, db };