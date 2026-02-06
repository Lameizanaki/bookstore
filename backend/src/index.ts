import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { authRouter } from "./routes/auth";
import { booksRouter } from "./routes/book";
import "./env";


dotenv.config();

console.log("DATABASE_URL loaded:", process.env.DATABASE_URL);

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: false,
  })
);

app.get("/", (_req, res) => res.send("API running"));

app.use("/auth", authRouter);
app.use("/books", booksRouter);

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
