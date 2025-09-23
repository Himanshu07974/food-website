// app.js
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
require("dotenv").config();

const authRouter = require("./routes/auth.routes");
const foodRouter = require("./routes/food.routes");
const foodPartnerRoutes = require("./routes/food-partner.routes");

const app = express();

// Build allowedOrigins array and ensure env var (if provided) is included
const allowedOrigins = [
  "http://localhost:5173", // local frontend dev
  "http://localhost:3000", // optional: if you ever run frontend on this port
  "https://food-website-1-7oqw.onrender.com",
  "https://food-website-kvio.onrender.com",
  // include FRONTEND_ORIGIN only if provided (avoid undefined entry)
].concat(process.env.FRONTEND_ORIGIN ? [process.env.FRONTEND_ORIGIN] : []);

// CORS options
const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (e.g., curl, mobile apps, or same-origin requests)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // helpful debug log so you can see what origin was blocked in logs
    console.warn("CORS blocked origin:", origin);
    return callback(new Error("CORS policy: origin not allowed"), false);
  },
  credentials: true, // IMPORTANT: allow cookies to be sent cross-site
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

// apply CORS middleware early (before routes)
app.use(cors(corsOptions));

// make sure preflight (OPTIONS) for ANY route is handled
app.options("*", cors(corsOptions));

// parse JSON bodies and cookies
app.use(express.json());
app.use(cookieParser());

// quick health route
app.get("/", (req, res) => res.json({ message: "ok" }));

// mount your routers
app.use("/api/auth", authRouter);
app.use("/api/food", foodRouter);
app.use("/api/food-partner", foodPartnerRoutes);

module.exports = app;
