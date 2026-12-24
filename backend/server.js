import express from "express";
// import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import app from "./app.js";

connectDB();

dotenv.config();

const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})
