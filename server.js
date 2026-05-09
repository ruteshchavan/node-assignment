import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mysql from "mysql2";

const app = express();

app.use(express.json());

// this code will setup db connection and create db
/// i have used cloud db (railway) so we can access the db anywhere while local db can work in local enviorment only
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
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
        INSERT INTO schools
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
