import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/PromptToInvoice";

// A single promise shared by every caller. Serverless hosts (Vercel) import
// this module once per instance and handle many requests, so reconnecting on
// each request would exhaust the Atlas connection limit.
let connectionPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
      .then((instance) => {
        console.log("DB CONNECTED");
        return instance.connection;
      })
      .catch((err) => {
        connectionPromise = null;
        console.error("DB connection failed:", err.message);
        throw err;
      });
  }

  return connectionPromise;
};
