import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import router from "./routes/index.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(morgan("dev"));

app.use(express.json());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log("Error connecting to MongoDB:", err);
  });

// test mail
// import { sendSignUpEmail } from "./services/mail.service.js";
// (async () => {
//   await sendSignUpEmail("your_email@example.com", "dummy-token-123");
// })();

// auth
app.use("/api/v1", router);

// stats
app.get("/", (req, res) => {
  res.status(200).json({ message: "Server is running" });
});

// 404 Not Found
app.use((req, res, next) => {
  res.status(404).json({ message: "Not Found" });
  next();
});

// 500 Internal Server Error
app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message });
  console.log(err);
  next();
});

app.listen(3030, () => {
  console.log("Server is running on port 3030");
});
