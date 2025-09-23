// controllers/auth.controller.js  (or wherever your original auth functions live)
const UserModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// helper to build cookie options based on env
function buildCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd, // only send cookie over HTTPS in production
    sameSite: isProd ? "none" : "lax", // none for cross-site in production
    maxAge: COOKIE_MAX_AGE,
    // domain/path can be added here if needed
  };
}

async function registerUser(req, res) {
  const { fullName, email, password } = req.body;

  const hash = bcrypt.hashSync(password, 10);
  const isUser = await UserModel.findOne({ email });
  if (isUser) {
    return res.status(400).json({
      message: "User already exists",
    });
  }
  const user = new UserModel({
    fullName,
    email,
    password: hash,
  });
  await user.save();

  const token = jwt.sign({ id: user._id.toString(), email }, process.env.JWT_SECRET, { expiresIn: "7d" });

  const cookieOptions = buildCookieOptions();
  res.cookie("token", token, cookieOptions);

  res.status(201).json({
    message: "User registered Successfully",
    user: {
      _id: user._id,
      name: user.fullName,
      email: user.email,
    },
  });
}

async function loginUser(req, res) {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email });
  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const token = jwt.sign({ id: user._id.toString(), email }, process.env.JWT_SECRET, { expiresIn: "7d" });

  const cookieOptions = buildCookieOptions();
  res.cookie("token", token, cookieOptions);

  res.status(200).json({
    message: "User logged in successfully",
    user: {
      _id: user._id,
      email: user.email,
      fullName: user.fullName,
    },
  });
}

async function logoutUser(req, res) {
  const cookieOptions = buildCookieOptions();
  // clear cookie with same options (some browsers need sameSite/secure details)
  res.clearCookie("token", cookieOptions);
  res.status(200).json({
    message: "User Logged Out Successfully",
  });
}

async function registerFoodPartner(req, res) {
  const { name, email, password, phone, contactName, address } = req.body;
  const ifAccount = await foodPartnerModel.findOne({ email });
  if (ifAccount) {
    return res.status(400).json({
      message: "Food Partner already exists",
    });
  }
  const hash = bcrypt.hashSync(password, 10);
  const foodPartner = new foodPartnerModel({
    name,
    email,
    password: hash,
    phone,
    contactName,
    address,
  });
  await foodPartner.save();

  const token = jwt.sign({ id: foodPartner._id.toString(), email }, process.env.JWT_SECRET, { expiresIn: "7d" });

  const cookieOptions = buildCookieOptions();
  res.cookie("token", token, cookieOptions);

  res.status(201).json({
    message: "Food Partner registered successfully",
    foodPartner: {
      _id: foodPartner._id,
      name: foodPartner.name,
      email: foodPartner.email,
      phone: foodPartner.phone,
      contactName: foodPartner.contactName,
      address: foodPartner.address,
    },
  });
}

async function loginFoodPartner(req, res) {
  const { email, password } = req.body;
  const foodPartner = await foodPartnerModel.findOne({ email });
  if (!foodPartner) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }
  const match = await bcrypt.compare(password, foodPartner.password);
  if (!match) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }
  const token = jwt.sign({ id: foodPartner._id.toString(), email }, process.env.JWT_SECRET, { expiresIn: "7d" });

  const cookieOptions = buildCookieOptions();
  res.cookie("token", token, cookieOptions);

  res.status(200).json({
    message: "Food Partner logged in successfully",
    foodPartner: {
      _id: foodPartner._id,
      email: foodPartner.email,
      name: foodPartner.name,
    },
  });
}

async function logoutFoodPartner(req, res) {
  const cookieOptions = buildCookieOptions();
  res.clearCookie("token", cookieOptions);
  res.status(200).json({
    message: "Food Partner Logged Out Successfully",
  });
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  registerFoodPartner,
  loginFoodPartner,
  logoutFoodPartner,
};
