import mongoose from "mongoose";

const connectDB = async () => {
  mongoose.connection.on("connected", () => {
    console.log("DB Connected");
  });
  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err?.message || err);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });
  // Accept multiple env var names
  const rawUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL ||
    process.env.MANGODB_URI ||
    "";
  if (!rawUri) {
    console.error(
      "Missing MONGODB_URI. Set it to a valid mongodb:// or mongodb+srv:// connection string."
    );
    process.exit(1);
  }
  const hasScheme = rawUri.startsWith("mongodb://") || rawUri.startsWith("mongodb+srv://");
  if (!hasScheme) {
    console.error(
      'Invalid MONGODB_URI. It must start with "mongodb://" or "mongodb+srv://".'
    );
    process.exit(1);
  }
  // Auto-append database name "ecommerce" if missing
  let uri = rawUri;
  // Case 1: ends right after host
  if (/^mongodb(?:\+srv)?:\/\/[^/]+$/.test(uri)) {
    uri = `${uri}/ecommerce`;
  }
  // Case 2: has query but no db name (e.g., ...mongodb.net/?retryWrites=...)
  if (/^mongodb(?:\+srv)?:\/\/[^/]+\/(?:\?|$)/.test(uri)) {
    // Insert "/ecommerce" (no trailing slash) before the query
    uri = uri.replace(/^(mongodb(?:\+srv)?:\/\/[^/]+)\/(?=\?)/, "$1/ecommerce");
  }
  try {
    console.log("Attempting MongoDB connection...");
    await mongoose.connect(uri);
    console.log("MongoDB connection established.");
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err?.message || err);
    process.exit(1);
  }
};

export default connectDB;

