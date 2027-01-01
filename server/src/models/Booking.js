import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    journey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Journey",
      required: true,
      index: true,
    },
    passenger: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    pickup: { type: String, required: true, trim: true, maxlength: 100 },
    drop: { type: String, required: true, trim: true, maxlength: 100 },
    pickupIndex: { type: Number, required: true, min: 0 },
    dropIndex: { type: Number, required: true, min: 1 },
    journeyRouteRevision: { type: Number, required: true, min: 0 },
    offerAmount: { type: Number, required: true, min: 1, max: 100000 },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
      index: true,
    },
    acceptedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

bookingSchema.index(
  { journey: 1, passenger: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  },
);
bookingSchema.index({ driver: 1, status: 1, createdAt: -1 });
bookingSchema.index({ passenger: 1, createdAt: -1 });

export default mongoose.model("Booking", bookingSchema);
