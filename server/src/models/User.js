import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      required: true,
      enum: ["passenger", "driver"],
      immutable: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 24,
      default: "",
    },
    vehicleType: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },
    vehicleNumber: {
      type: String,
      trim: true,
      maxlength: 24,
      default: "",
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
