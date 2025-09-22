// controllers/auth.controller.js
require("dotenv").config();
const UserModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// helper to produce cookie options consistently
function cookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: !!isProd, // send cookie only over HTTPS in production
    sameSite: isProd ? "none" : "lax", // 'none' in prod for cross-site (with secure), otherwise lax for dev
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/", // cookie available site-wide
  };
}

async function registerUser(req, res) {
  try {
    const { fullName, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Missing email or password" });
    }

    const isUser = await UserModel.findOne({ email });
    if (isUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = new UserModel({
      fullName,
      email,
      password: hash,
    });
    await user.save();

    // create token (use a small payload, avoid sending password)
    const token = jwt.sign({ id: user._id.toString(), email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // set cookie with options
    res.cookie("token", token, cookieOptions());

    return res.status(201).json({
      message: "User registered Successfully",
      user: {
        _id: user._id,
        name: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("registerUser error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Missing email or password" });
    }

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // generate JWT token
    const token = jwt.sign({ id: user._id.toString(), email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // set cookie
    res.cookie("token", token, cookieOptions());

    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
      },
    });
  } catch (err) {
    console.error("loginUser error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function logoutUser(req, res) {
  try {
    // clear cookie using same path / options
    res.clearCookie("token", { path: "/", sameSite: cookieOptions().sameSite, secure: cookieOptions().secure });
    return res.status(200).json({ message: "User Logged Out Successfully" });
  } catch (err) {
    console.error("logoutUser error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function registerFoodPartner(req, res) {
  try {
    const { name, email, password, phone, contactName, address } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Missing email or password" });
    }

    const ifAccount = await foodPartnerModel.findOne({ email });
    if (ifAccount) {
      return res.status(400).json({ message: "Food Partner already exists" });
    }

    const hash = await bcrypt.hash(password, 10);
    const foodPartner = new foodPartnerModel({
      name,
      email,
      password: hash,
      phone,
      contactName,
      address,
    });
    await foodPartner.save();

    const token = jwt.sign({ id: foodPartner._id.toString(), email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("token", token, cookieOptions());

    return res.status(201).json({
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
  } catch (err) {
    console.error("registerFoodPartner error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function loginFoodPartner(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Missing email or password" });

    const foodPartner = await foodPartnerModel.findOne({ email });
    if (!foodPartner) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, foodPartner.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: foodPartner._id.toString(), email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, cookieOptions());

    return res.status(200).json({
      message: "Food Partner logged in successfully",
      foodPartner: {
        _id: foodPartner._id,
        email: foodPartner.email,
        name: foodPartner.name,
      },
    });
  } catch (err) {
    console.error("loginFoodPartner error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

async function logoutFoodPartner(req, res) {
  try {
    res.clearCookie("token", { path: "/", sameSite: cookieOptions().sameSite, secure: cookieOptions().secure });
    return res.status(200).json({ message: "Food Partner Logged Out Successfully" });
  } catch (err) {
    console.error("logoutFoodPartner error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  registerFoodPartner,
  loginFoodPartner,
  logoutFoodPartner,
};
