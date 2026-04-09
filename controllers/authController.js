const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");




exports.registerUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  let user = await User.findOne({ email });


  if (user) {
    if (user.isVerified) {
      return res.status(400).json({ message: "User already exists" });
    }

    // ✅ SAME TOKEN USE (IMPORTANT FIX)
    if (!user.verificationToken) {
      user.verificationToken = crypto.randomBytes(32).toString("hex");
      await user.save();
    }

    const token = user.verificationToken;

    const link = `https://login-766w.onrender.com/api/auth/verify-email?token=${token}`;
    console.log("VERIFY LINK:", link);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify Email",
      html: `
        <h2>Click to verify</h2>
        <p>${link}</p>
        <a href="${link}">Verify Email</a>
      `,
    });

    return res.json({ message: "Verification link resent 📩" });
  }

  // 🆕 NEW USER
  const hashpassword = await bcrypt.hash(password, 10);
  const token = crypto.randomBytes(32).toString("hex");

  user = await User.create({
    email,
    password: hashpassword,
    isVerified: false,
    verificationToken: token,
  });

  const link = `https://login-766w.onrender.com/api/auth/verify-email?token=${token}`;
  console.log("VERIFY LINK:", link);

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify Email",
    html: `
      <h2>Welcome 🎉</h2>
      <p>${link}</p>
      <a href="${link}">Verify Email</a>
    `,
  });

  res.json({ message: "Verification link sent 📩" });
};



exports.verifyEmail = async (req, res) => {
    console.log("VERIFY API HIT 🔥");
  const { token } = req.query;

  console.log("TOKEN FROM URL:", token);

  const user = await User.findOne({ verificationToken: token });

  console.log("USER FOUND:", user);

  if (!user) {
    return res.send("Invalid or expired link ❌");
  }

  user.isVerified = true;
  user.verificationToken = null;
  await user.save();

  const authToken = jwt.sign(
    { userId: user._id, email: user.email },
    "SECRET_KEY",
    { expiresIn: "1d" }
  );

  res.send(`
  <html>
    <head>
      <title>Email Verified</title>
      <style>
        body {
          font-family: Arial;
          text-align: center;
          margin-top: 100px;
          background: #0f172a;
          color: white;
        }
        .box {
          background: #1e293b;
          padding: 30px;
          border-radius: 10px;
          display: inline-block;
        }
        a {
          display: inline-block;
          margin-top: 20px;
          padding: 10px 20px;
          background: #3b82f6;
          color: white;
          text-decoration: none;
          border-radius: 5px;
        }
      </style>
    </head>
    <body>
      <div class="box">
        <h1>✅ Email Verified Successfully</h1>
        <p>You can now login</p>
        <a href="http://localhost:3000/login">Go to Login</a>
      </div>
    </body>
  </html>
`);
};
// 🔥 LOGIN
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  if (!user.isVerified) {
    return res.status(400).json({ message: "Verify email first" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ message: "Wrong password" });
  }

  const token = jwt.sign(
    { userId: user._id, email: user.email },
    "SECRET_KEY",
    { expiresIn: "1d" },
  );

  res.json({ token });
};
