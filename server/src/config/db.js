import mongoose from "mongoose";

export async function connectDb(uri) {
  if (!uri || uri.includes("your_mongodb_atlas_connection_string")) {
    throw new Error(
      "MONGODB_URI is missing. Copy server/.env.example to server/.env and paste your Atlas connection string."
    );
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  return mongoose.connection;
}
