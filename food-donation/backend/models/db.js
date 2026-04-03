// In-memory database (replace with MongoDB/PostgreSQL in production)
const { v4: uuidv4 } = require('uuid');

const db = {
  users: [],
  foods: [],
  requests: []
};

// User operations
const Users = {
  create: (userData) => {
    const user = { id: uuidv4(), createdAt: new Date().toISOString(), ...userData };
    db.users.push(user);
    return user;
  },
  findByEmail: (email) => db.users.find(u => u.email === email),
  findById: (id) => db.users.find(u => u.id === id),
};

// Food operations
const Foods = {
  create: (foodData) => {
    const food = { id: uuidv4(), status: 'available', createdAt: new Date().toISOString(), ...foodData };
    db.foods.push(food);
    return food;
  },
  findAll: () => db.foods,
  findById: (id) => db.foods.find(f => f.id === id),
  findByDonor: (donorId) => db.foods.filter(f => f.donorId === donorId),
  update: (id, updates) => {
    const idx = db.foods.findIndex(f => f.id === id);
    if (idx === -1) return null;
    db.foods[idx] = { ...db.foods[idx], ...updates };
    return db.foods[idx];
  },
  delete: (id) => {
    const idx = db.foods.findIndex(f => f.id === id);
    if (idx === -1) return false;
    db.foods.splice(idx, 1);
    return true;
  }
};

// Request operations
const Requests = {
  create: (requestData) => {
    const request = { id: uuidv4(), createdAt: new Date().toISOString(), ...requestData };
    db.requests.push(request);
    return request;
  },
  findAll: () => db.requests,
  findById: (id) => db.requests.find(r => r.id === id),
  findByReceiver: (receiverId) => db.requests.filter(r => r.receiverId === receiverId),
  findByFood: (foodId) => db.requests.filter(r => r.foodId === foodId),
  update: (id, updates) => {
    const idx = db.requests.findIndex(r => r.id === id);
    if (idx === -1) return null;
    db.requests[idx] = { ...db.requests[idx], ...updates };
    return db.requests[idx];
  }
};

module.exports = { Users, Foods, Requests };