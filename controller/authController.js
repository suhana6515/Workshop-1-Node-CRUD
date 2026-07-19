//Importing users.js file where schema is defined
const User = require("../models/users");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  // Using try catch for exception hadling
  try {
    //Getting user email and password from request body
    const email = req.body.email;
    const password = req.body.password;

    //Checks if email and password are missing. If its not found, it returns error message
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and Password are required" });
    }

    //Converts email in uppercase to lowercase to accept email written in any form
    const emailInLowerCase = email.toLowerCase();
    const existingUser = await User.findOne({ email: emailInLowerCase });

    //Checks if a user has already registered. If true then return error message
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    //Applying uni-directional password scrambling method to store in DB using BCRYPT package where salt is dedicated to 10 length
    const hasedPassword = await bcrypt.hash(password, 10);

    await User.create({
      email: emailInLowerCase,
      password: hasedPassword,
    });

    return res.status(200).json({ message: "User registered successfully." });
  } catch (error) {
    //If any abruption occurs in the code, it throws error
    console.log(error);
  }
};

const login = async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const emailInLowerCase = email.toLowerCase();
    const existingUser = await User.findOne({ email: emailInLowerCase });

    if (!existingUser) {
      return res.status(400).json({ message: "User doesnt exists" });
    }

    //Compares the password entered by the user while logging in, with the hashed password stored while registering.
    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );

    //If the compared password is not true, it throws error message
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" });
    }

    //While logging in, it creates a token for valid login and time interval
    const token = jwt.sign(
      {
        email: existingUser.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    return res.status(200).json({ message: "Login successful", token: token });
  } catch (error) {
    console.log(error);
    //It throws server-side error message
    return res.status(500).json({ message: "Something went wrong" });
  }
};

const authController = {
  register,
  login,
};

module.exports = authController;
