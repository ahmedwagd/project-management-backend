import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import aj from "../libs/arcjet.js";
import { sendSignUpEmail } from "../libs/sendEmail.js";
import User from "../models/user.model.js";
import Verification from "../models/verification.model.js";

async function registerUser(req, res) {
  try {
    const { name, email, password, confirmPassword } = req.body;
    const decision = await aj.protect(req, { email }); // Deduct 5 tokens from the bucket
    // console.log("Arcjet decision", decision);

    if (decision.isDenied()) {
      return res.status(403).json({ message: "Invalid email or password" });
    }
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Optional: validate passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create a new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, property: "Email Verification" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    await Verification.create({
      userId: user._id,
      token,
      expiresAt: Date.now() + 60 * 60 * 1000,
    });

    // Send verification email
    const emailSent = await sendSignUpEmail(email, token);
    if (!emailSent) {
      return res
        .status(500)
        .json({ message: "Failed to send verification email" });
    }

    // Only one response from here on
    return res.status(201).json({
      message: "Verification email sent. Please verify your email to login.",
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
async function verifyEmail(req, res) {
  try {
    const { token } = req.body;
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload) {
      return res.status(400).json({ message: "Unauthorized" });
    }

    const { userId, property } = payload;
    if (property !== "Email Verification") {
      return res.status(400).json({ message: "Unauthorized" });
    }

    // Check if token exists
    const verification = await Verification.findOne({ userId, token });
    if (!verification) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }
    // Check if token is expired
    const isExpired = verification.expiresAt < Date.now();
    if (isExpired) {
      return res.status(400).json({ message: "Token expired" });
    }
    // user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }
    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Email already verified" });
    }
    user.isEmailVerified = true;
    await user.save();
    await Verification.findByIdAndDelete(verification._id);
    return res.status(200).json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("Email verification error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
async function loginUser(req, res) {
  try {
    const { email, password } = req.body;
    // console.log(email, password);
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    console.log(user);
    // // Check if password is correct
    // const isPasswordCorrect = await bcrypt.compare(password, user.password);
    // if (!isPasswordCorrect) {
    //   res.status(400).json({ message: "Invalid email or password" });
    // }
    console.log("Password is correct", user.password);
    // TODO: Generate JWT token
    // const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    //   expiresIn: "1h",
    // });
    // TODO: Set JWT token as HTTP-only cookie
    // res.cookie("token", token, {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === "production",
    //   sameSite: "strict",
    // });
    // TODO: Send token in response
    // res.status(200).json({ message: "Login successful", token });
    res.status(200).json({ message: "Login successful" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
}

export { loginUser, registerUser, verifyEmail };
