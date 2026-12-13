const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const nodemailer = require("nodemailer");

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const registrationController = async (req, res) => {
  let { fullName, email, password, confirmPassword, terms, role } = req.body;

  if (!fullName || !email || !password || !confirmPassword || !terms) {
    return res.status(400).json({
      success: false,
      message: "Please fill the all fields",
    });
  }

  if (!emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter your valid email",
    });
  }

  let existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "This email is already exist",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password do not match",
    });
  }

  let hashedPassword = bcrypt.hashSync(password, 10);

  await User.create({
    fullName,
    email,
    password: hashedPassword,
    terms,
    role,
  });

  try {
    const info = await transporter.sendMail({
      from: `"Example Team" <${process.env.SMTP_USER}>`, // sender address
      to: email, // list of recipients
      subject: "Hello", // subject line
      html: "<b>Registration Successful</b>", // HTML body
    });

    console.log("Message sent: %s", info.messageId);
    // Preview URL is only available when using an Ethereal test account
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }

  return res.status(201).json({
    success: true,
    message: "Registration Successful",
  });
};

const loginController = async (req, res) => {
  let { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please fill the all fields",
    });
  }

  let existUser = await User.findOne({ email });

  if (!existUser) {
    return res.status(400).json({
      success: false,
      message: "User not found.",
    });
  }

  let isMatch = bcrypt.compareSync(password, existUser.password);

  if (!isMatch) {
    return res.status(400).json({
      success: false,
      message: "Please enter your valid email or password",
    });
  }

  let accessToken = jwt.sign(
    {
      fullName: existUser.fullName,
      email: existUser.email,
      role: existUser.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  return res.status(200).json({
    success: true,
    message: "Login Successful",
    accessToken,
  });
};

module.exports = { registrationController, loginController };
