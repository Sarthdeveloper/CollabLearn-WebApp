import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/*
---------------------------------------
SIGNUP CONTROLLER
---------------------------------------
*/
export const signup = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  try {

    // ✅ CHANGE 1: Added basic validation (prevents empty fields)
    if (!firstName || !lastName || !email || !password) {
        
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // ✅ CHANGE 2: Simplified bcrypt hashing (no need for separate salt)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // ✅ CHANGE 3: Added cookie options for better security
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
      },
    });

  } catch (error) {
    // ✅ CHANGE 4: Added error logging + response
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/*
---------------------------------------
SIGNIN CONTROLLER
---------------------------------------
*/
export const signin = async (req, res) => {
  const { email, password } = req.body;

  try {

    // ✅ CHANGE 5: Added validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // ✅ CHANGE 6: Made cookie config same as signup
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    // ✅ CHANGE 7: Fixed inconsistent field names
    // before: first_name / last_name
    // now: firstName / lastName (same as signup + frontend)

    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/*
---------------------------------------
LOGOUT CONTROLLER
---------------------------------------
*/
export const logout = (req, res) => {

  // no change needed here
  res.clearCookie("token");

  res.json({ message: "Logged out successfully" });
};