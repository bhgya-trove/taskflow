const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:3000" }
});

// 1. DATABASE CONNECTION (Ensure your real link is here)
const dbURI = "mongodb+srv://bhagya_campus:TaskFlow2026@campusconnect.0d3coy4.mongodb.net/?appName=campusconnect";

mongoose.connect(dbURI)
  .then(() => console.log("✅ DB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// 2. SCHEMA
const Task = mongoose.model('Task', new mongoose.Schema({
  title: String,
  status: { type: String, default: 'To-Do' }
}));

// 3. API ROUTES
app.get('/api/tasks', async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

app.post('/api/tasks', async (req, res) => {
  const newTask = new Task(req.body);
  await newTask.save();
  io.emit('taskUpdated', { message: `New task added: ${newTask.title}` });
  res.json(newTask);
});

app.patch('/api/tasks/:id', async (req, res) => {
  const updatedTask = await Task.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  io.emit('taskUpdated', { message: `Task moved to ${updatedTask.status}` });
  res.json(updatedTask);
});

// NEW: Delete Route
app.delete('/api/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  io.emit('taskUpdated', { message: "Task deleted" });
  res.sendStatus(200);
});

server.listen(5000, () => console.log("🚀 Server running on Port 5000"));