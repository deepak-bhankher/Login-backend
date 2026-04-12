const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// exports.registerUser = async (req, res) => {
//   const { email, password } = req.body;

//   if (!email || !password) {
//     return res.status(400).json({ message: "Email and password required" });
//   }

//   let user = await User.findOne({ email });

//   if (user) {
//     if (user.isVerified) {
//       return res.status(400).json({ message: "User already exists" });
//     }

//     if (!user.verificationToken) {
//       user.verificationToken = crypto.randomBytes(32).toString("hex");
//       await user.save();
//     }

//     const token = user.verificationToken;

//    const link = `https://login-backend-1-a5vl.onrender.com/api/auth/verify-email?token=${token}`;
//     console.log("VERIFY LINK:", link);

//     const transporter = nodemailer.createTransport({
//       service: "gmail",
//       auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS,
//       },
//     });

//     // await transporter.sendMail({
//     //   from: process.env.EMAIL_USER,
//     //   to: email,
//     //   subject: "Verify Email",
//     //   html: `
//     //     <h2>Click to verify</h2>
//     //     <p>${link}</p>
//     //     <a href="${link}">Verify Email</a>
//     //   `,
//     // });

//     // return res.json({ message: "Verification link sent email" });

//     try {
//   await transporter.sendMail({
//     from: process.env.EMAIL_USER,
//     to: email,
//     subject: "Verify Email",
//     html: `
//       <h2>Click to verify</h2>
//       <a href="${link}">Verify Email</a>
//     `,
//   });

//   res.json({ message: "Verification link sent email" });

// } catch (err) {
//   console.log("EMAIL ERROR:", err);

//   // 🔥 fallback: email fail ho to bhi response de
//   res.json({
//     message: "Email failed but link generated",
//     link: link
//   });
// }


//   }

//   const hashpassword = await bcrypt.hash(password, 10);
//   const token = crypto.randomBytes(32).toString("hex");

//   user = await User.create({
//     email,
//     password: hashpassword,
//     isVerified: false,
//     verificationToken: token,
//   });

//  const link = `https://login-backend-1-a5vl.onrender.com/api/auth/verify-email?token=${token}`;
//   console.log("VERIFY LINK:", link);

//   const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.EMAIL_PASS,
//     },
//   });

// const link = `https://login-backend-1-a5vl.onrender.com/api/auth/verify-email?token=${token}`;

// return res.json({
//   message: "User registered",
//   link: link
// });


//   await transporter.sendMail({
//     from: process.env.EMAIL_USER,
//     to: email,
//     subject: "Verify Email",
//     html: `
//       <h2>Welcome Deep</h2>
//       <p>${link}</p>
//       <a href="${link}">Verify Email</a>
//     `,
//   });

//   res.json({ message: "Verification link sent email " });
// };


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

    if (!user.verificationToken) {
      user.verificationToken = crypto.randomBytes(32).toString("hex");
      await user.save();
    }

    const link = `https://login-backend-1-a5vl.onrender.com/api/auth/verify-email?token=${user.verificationToken}`;

    return res.json({
      message: "User exists, verify using link",
      link: link,
    });
  }

  const hashpassword = await bcrypt.hash(password, 10);
  const token = crypto.randomBytes(32).toString("hex");

  user = await User.create({
    email,
    password: hashpassword,
    isVerified: false,
    verificationToken: token,
  });

  const link = `https://login-backend-1-a5vl.onrender.com/api/auth/verify-email?token=${token}`;

  return res.json({
    message: "User registered",
    link: link,
  });
};




exports.verifyEmail = async (req, res) => {
  console.log("VERIFY API HIT ");
  const { token } = req.query;

  console.log("TOKEN FROM URL:", token);

  const user = await User.findOne({ verificationToken: token });

  console.log("USER FOUND:", user);

  if (!user) {
    return (res.status(400).json({ message: "invalid and expired link" }));
  }

  user.isVerified = true;
  user.verificationToken = null;
  await user.save();

  const authToken = jwt.sign(
    { userId: user._id, email: user.email },
    "SECRET_KEY",
    { expiresIn: "1d" },
  );

  res.redirect(
  `https://coruscating-squirrel-bb4b29.netlify.app/verify-email?token=${authToken}`
);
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
