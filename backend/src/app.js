// app.js (replace your current file with this)
// - ensures CORS is configured correctly for credentialed cookies
// - uses cookie-parser before routes
// - provides a recommended cookie options example for login route usage

const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
require("dotenv").config();

const authRouter = require("./routes/auth.routes");
const foodRouter = require("./routes/food.routes");
const foodPartnerRoutes = require("./routes/food-partner.routes");

const app = express();

// --- configuration ---
// set allowed origin explicitly (safer than origin: true).
// For local dev use something like: http://localhost:5173
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

// CORS: allow credentials (cookies) and the specific origin.
// Note: if you use multiple origins in prod, implement a whitelist check.
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      // allow our frontend origin
      if (origin === FRONTEND_ORIGIN) return callback(null, true);
      // otherwise block
      return callback(new Error("CORS policy: origin not allowed"), false);
    },
    credentials: true, // <-- important: allows cookies to be sent
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// parse JSON bodies
app.use(express.json());

// parse cookies (this must come before your auth middleware / routes that read cookies)
app.use(cookieParser());

// small helper for preflight responses (optional, but explicit)

// root
app.get("/", (req, res) => {
  res.json({ message: "This is our route" });
});

// mount routes (these can rely on cookies being parsed)
app.use("/api/auth", authRouter);
app.use("/api/food", foodRouter);
app.use("/api/food-partner", foodPartnerRoutes);

module.exports = app;
