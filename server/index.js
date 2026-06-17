require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

const authRoutes = require("./routes/auth");
const customerRoutes = require("./routes/customers");
const chatRoutes = require("./routes/chat");
const analyticsRoutes = require("./routes/analytics");
const adminRoutes = require("./routes/admin");
const { errorHandler } = require("./middleware/error");
const { attachIo } = require("./services/realtime");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_ORIGIN || "*", credentials: true },
});
attachIo(io);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*", credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

io.on("connection", (socket) => {
  socket.on("join:agent", () => socket.join("agents"));
  socket.on("join:session", (sessionId) => socket.join(`session:${sessionId}`));
});

const PORT = process.env.PORT || 4000;
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("[mongo] connected");
    server.listen(PORT, () => console.log(`[api] listening on :${PORT}`));
  })
  .catch((err) => {
    console.error("[mongo] connection error", err);
    process.exit(1);
  });
