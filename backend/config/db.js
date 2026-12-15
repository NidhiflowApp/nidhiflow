const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const options = process.env.NODE_ENV === "development"
      ? { dbName: "nidhiflow_dev" }
      : {};

    const conn = await mongoose.connect(process.env.MONGO_URI, options);

    console.log(`MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
