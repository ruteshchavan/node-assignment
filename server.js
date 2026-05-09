import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mysql from "mysql2";

const app = express();

app.use(express.json());

// this code will setup db connection and create db
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.log("DB Connection Failed");
    console.log(err);
    return;
  }

  console.log("MySQL Connected");
});

// testing API
app.get("/", (req, res) => {
  res.send("API working");
  console.log("API working");
});

// API for adding school data
app.post("/addSchool", async (req, res) => {
  const { name, address, latitude, longitude } = req.body;

  if (!name || !address) {
    return res.status(400).json({
      message: "Name and address are required",
    });
  }

  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return res.status(400).json({
      message: "Latitude and longitude must be numbers",
    });
  }

  const query = `
        INSERT INTO school
        (name, address, latitude, longitude)
        VALUES (?, ?, ?, ?)
    `;

  db.query(query, [name, address, latitude, longitude], (err, result) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        message: "Database error",
        error: err.message,
      });
    }

    res.status(201).json({
      message: "School added successfully",
    });
  });
});

// API for display school data
app.get("/listSchools", (req, res) => {
  const query = "SELECT * FROM school";

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database Error",
        err: err.message,
      });
    }

    res.status(200).json(results);
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
