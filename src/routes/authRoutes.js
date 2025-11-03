import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import _db from "../db.js";

const router = express.Router();

// Register User
router.post("/register", (req, res) => {
  const { username, email, password } = req.body;
  const hashedPassword = bcrypt.hashSync(password, 8);
  if (!username) {
    return res.status(401).json({ message: "username can not be null" });
  }

  const getEmail = _db.prepare("SELECT * FROM users WHERE email = ?");
  const userEmail = getEmail.get(email);
  if (userEmail) {
    return res.status(401).json({ message: "Email already exist" });
  }

  //Saving new user to the db
  try {
    const insertUser = _db.prepare(
      "INSERT INTO users (username, email, password) VALUES (?,?,?)"
    );

    const result = insertUser.run(username, email, hashedPassword);

    //Create Token
    const token = jwt.sign(
      {
        id: result.lastInsertRowid,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );
    res.json(token);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Login User
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  try {
    const getUser = _db.prepare(`SELECT * FROM users WHERE email = ?`);
    const user = getUser.get(email);
    if (!user) return res.status(401).json({ message: "user not found" });

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });
    res.json({ token });
  } catch (error) {
    console.log(error.message);
    res.status(501).json({ message: "Server error" });
  }
});

export default router;
