const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const cookieParser = require('cookie-parser');
const Router = express.Router();


Router.use(express.urlencoded({ extended: false }));
Router.use(cookieParser());


Router.get("/register", (req, res) => {
  res.render("register");
});

Router.get("/login", (req, res) => {
  res.render("login");
});

Router.get("/logout", (req,res)=>{
    res.render("logout");
})

Router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;
  try {
    if (!username || !password || !email) {
      return res.send("incomplete information.");
    }
    const user = await User.exists({ $or: [{ email }, { username }] });
    if (user) {
      return res.send("user with that email/username already exists.");
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    await User.create({
      username: username,
      email: email,
      password: hashedPassword,
    });
    res.redirect("/login");
  } catch (error) {
    res.status(500).json({ message: error.message, error: error });
  }
});

Router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.send("no email/password.");
    }
    const user = await User.findOne({ email: email });
    console.log(user);
    if (!user) {
      return res.send("no user with this email exists");
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.send("incorrect password.");
    }
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" }
    );
    res.cookie("token",token);
    res.redirect("/blogs");
  } catch (error) {
    res.status(500).json({ message: error.message, error: error });
  }
});
Router.post("/logout",(req,res)=>{
    res.clearCookie("token");
    res.redirect("/");
});

module.exports = Router;
