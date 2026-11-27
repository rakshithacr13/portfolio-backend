const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const contactRoutes = require("./routes/contactRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_ORIGINS || "http://localhost:5500,http://127.0.0.1:5500")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Allow tools such as Postman that do not send an Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("This website is not allowed to access the API."));
  }
}));

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Portfolio backend API is running.",
    endpoints: ["/api/health", "/api/contact"]
  });
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "API is healthy." });
});

app.use("/api/contact", contactRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint not found." });
});

app.use((err, req, res, next) => {
  console.error(err.message);
  const status = err.message.includes("not allowed") ? 403 : 500;
  res.status(status).json({
    success: false,
    message: status === 403 ? err.message : "Something went wrong on the server."
  });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Portfolio API running at http://localhost:${PORT}`);
  });
}

startServer();
