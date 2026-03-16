import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { GoogleGenAI } from "@google/genai";
import Message from "./models/messageModel.js";

dotenv.config();

const app = express();
const server = createServer(app);

const PORT = process.env.PORT || 3000;

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

/* =============================
   Middleware
============================= */

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

/* =============================
   Gemini AI
============================= */

const genai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

/* =============================
   AI Route
============================= */

app.post("/ask-ai", async (req, res) => {
  const { question } = req.body || {};

  if (!question) {
    return res.status(400).json({
      error: "Question is required",
    });
  }

  try {
    const response = await genai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: question,
    });

    res.json({
      answer: response.text,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "AI failed",
    });
  }
});

/* =============================
   Routes
============================= */

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

/* =============================
   Socket.IO
============================= */

let users = [];

io.on("connection", async (socket) => {
  console.log("User connected:", socket.id);
const oldMessages = await Message
  .find()
  .sort({ createdAt: -1 })
  .limit(50);

socket.emit(
  "load messages",
  oldMessages.reverse().map((msg) => ({
    name: msg.name,
    text: msg.text,
    createdAt: msg.createdAt,
    senderId: msg.userId
  }))
);

 socket.on("chat message", async (msg) => {

  const newMessage = new Message({
    name: socket.username,
    text: msg.text,
    userId: socket.id
  });

  const savedMessage = await newMessage.save();

 io.emit("chat message", {
  name: socket.username,
  text: savedMessage.text,
  createdAt: savedMessage.createdAt,
  senderId: socket.id
});

});
  socket.on("user joined", (username) => {
  console.log("Username received:", username);
  if (!username) return;

  socket.username = username;

  users.push({
    id: socket.id,
    name: username,
  });

  io.emit("users", users);
});

  
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    users = users.filter((user) => user.id !== socket.id);

    io.emit("users", users);
  });
});

/* =============================
   Start Server
============================= */

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server start failed:", error);
  }
};

startServer();
