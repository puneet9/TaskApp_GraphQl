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

// Simple on-disk persistence for tasks so changes survive server restarts during development.
// This is intentionally minimal (synchronous) for the demo repository. In production use a DB.
const fs = require('fs');
const path = require('path');
const TASKS_FILE = path.join(__dirname, 'tasks.json');

// Try to load persisted tasks if available
try {
  if (fs.existsSync(TASKS_FILE)) {
    const raw = fs.readFileSync(TASKS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      tasks = parsed;
      // ensure counter continues from persisted tasks
      taskIdCounter = Math.max(taskIdCounter, (tasks.reduce((mx, t) => Math.max(mx, Number(t.id)), 0) || 0) + 1);
      console.log('📦 Loaded', tasks.length, 'tasks from', TASKS_FILE);
    }
  }
} catch (err) {
  console.error('Failed to load persisted tasks:', err);
}

const persistTasks = () => {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist tasks:', err);
  }
};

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

// Extend auth with helpers for signup
auth.getUserByEmail = (email) => {
  const user = users.find(u => u.email === email);
  return user ? { id: user.id, email: user.email, name: user.name } : null;
};

auth.createUser = ({ email, password, name }) => {
  const newId = String(users.length + 1 + Math.floor(Math.random() * 1000));
  const newUser = { id: newId, email, name, password };
  users.push(newUser);
  return { id: newUser.id, email: newUser.email, name: newUser.name };
};

// Password reset token storage (in-memory for demo)
const resetTokens = {};

auth.generateResetToken = (userId) => {
  // Generate a short random token (in production use secure random + expiry)
  const token = Math.random().toString(36).substr(2, 8) + Date.now().toString(36).substr(-4);
  return token;
};

auth.storeResetToken = (token, userId) => {
  // Store with expiry timestamp (15 minutes)
  const expiresAt = Date.now() + 15 * 60 * 1000;
  resetTokens[token] = { userId, expiresAt };
};

auth.getResetEntry = (token) => {
  const entry = resetTokens[token];
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    delete resetTokens[token];
    return null;
  }
  return entry;
};

auth.consumeResetToken = (token) => {
  delete resetTokens[token];
};

auth.updatePassword = (userId, newPassword) => {
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return false;
  users[idx].password = newPassword;
  return true;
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
    // persist
    persistTasks();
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
    // persist
    persistTasks();
    return updatedTask;
  },

  deleteTask: (id, userId) => {
    const taskIndex = tasks.findIndex(task => task.id === id && task.userId === userId);
    if (taskIndex === -1) return null;

    const deletedTask = tasks[taskIndex];
    tasks.splice(taskIndex, 1);
    // persist
    persistTasks();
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
    // persist
    persistTasks();
    return updatedTask;
  }
};

module.exports = { auth, db };