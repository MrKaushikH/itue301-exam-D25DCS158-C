require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Hub = require("../models/Hub");

const DEFAULT_HUBS = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Surat Textile Hub",
    city: "Surat",
    pincode: "395002",
    isOperational: true,
  },
  {
    name: "Rajkot Saurashtra Hub",
    city: "Rajkot",
    pincode: "360001",
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hubData of DEFAULT_HUBS) {
      const result = await Hub.updateOne(
        { name: hubData.name, pincode: hubData.pincode },
        { $setOnInsert: hubData },
        { upsert: true }
      );
      if (result.upsertedCount > 0) {
        console.log(`[SEED] Inserted hub: ${hubData.name} (${hubData.city})`);
      } else {
        console.log(`[SEED] Hub already exists: ${hubData.name}`);
      }
    }

    const total = await Hub.countDocuments();
    console.log(`[SEED] Total hubs in database: ${total}`);
  } catch (err) {
    console.error("[SEED ERROR]", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedHubs();
