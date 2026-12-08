require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Customer = require("../models/Customer");

async function createAgent() {
  try {
    await connectDB();

    const name = process.env.AGENT_NAME || "SwiftParcel Agent";
    const email = (process.env.AGENT_EMAIL || "agent@swiftparcel.in").toLowerCase().trim();
    const password = process.env.AGENT_PASSWORD || "Agent@123";
    const phone = process.env.AGENT_PHONE || "9876543210";

    const existing = await Customer.findOne({ email });
    if (existing) {
      if (existing.role !== "agent") {
        existing.role = "agent";
        await existing.save();
        console.log(`[AGENT] Updated existing user '${email}' to role 'agent'.`);
      } else {
        console.log(`[AGENT] Agent account already exists: ${email}`);
      }
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: "agent",
    });

    console.log(`[AGENT] Created agent account: ${email}`);
  } catch (err) {
    console.error("[AGENT ERROR]", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAgent();
