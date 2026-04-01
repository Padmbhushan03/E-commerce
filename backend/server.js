import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
// Ensure .env is loaded from backend directory even if started elsewhere
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });
const mongoEnvCandidates = [
  "MONGODB_URI",
  "MONGO_URI",
  "MONGO_URL",
  "DATABASE_URL",
  "MANGODB_URI",
];
const foundMongoKey = mongoEnvCandidates.find((k) => Boolean(process.env[k]));
console.log(
  "Env loaded.",
  foundMongoKey ? `Using ${foundMongoKey} for MongoDB.` : "No MongoDB URI env var found."
);
import connectDB from "./config/mangodb.js";
import connectCloudinary from "./config/cloudinary.js";
import userRouter from "./routes/userRoutes.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";

// App Config
const app = express();
const port = process.env.PORT || 4000;
connectDB();
connectCloudinary();

// Middleware configuration
app.use(express.json());
app.use(cors());

// Api Endpoints
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

// Debug route to test
app.get("/test-user-route", (req, res) => {
  res.json({ message: "Route test successful", path: "/api/user/all should work" });
});

app.get("/", (request, response) => {
  response.send("API Working");
});

app.listen(port, () => console.log("Server Started on PORT :" + port));
