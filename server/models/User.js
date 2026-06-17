const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    name: String,
    role: { type: String, enum: ["agent", "admin"], default: "agent" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
