import mongoose from "mongoose";

const stopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    nameNormalized: { type: String, required: true, index: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coordinates) =>
          coordinates.length === 2 &&
          coordinates.every(Number.isFinite) &&
          coordinates[0] >= -180 &&
          coordinates[0] <= 180 &&
          coordinates[1] >= -90 &&
          coordinates[1] <= 90,
        message: "Coordinates must be [longitude, latitude].",
      },
    },
  },
  { _id: false },
);

const locationSnapshotSchema = new mongoose.Schema(
  {
    coordinates: {
      type: [Number],
      validate: {
        validator: (coordinates) =>
          coordinates.length === 2 &&
          coordinates.every(Number.isFinite) &&
          coordinates[0] >= -180 &&
          coordinates[0] <= 180 &&
          coordinates[1] >= -90 &&
          coordinates[1] <= 90,
        message: "Location snapshot must be [longitude, latitude].",
      },
    },
    sharedAt: { type: Date, default: null },
  },
  { _id: false },
);

const journeySchema = new mongoose.Schema(
  {
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    stops: {
      type: [stopSchema],
      required: true,
      validate: {
        validator: (stops) => stops.length >= 2 && stops.length <= 25,
        message: "A journey must have between 2 and 25 ordered stops.",
      },
    },
    departureAt: { type: Date, required: true, index: true },
    pricePerSeat: { type: Number, required: true, min: 1, max: 100000 },
    seatsTotal: { type: Number, required: true, min: 1, max: 8 },
    seatsAvailable: { type: Number, required: true, min: 0, max: 8 },
    routeRevision: { type: Number, required: true, default: 0, min: 0 },
    route: {
      type: {
        type: String,
        enum: ["LineString"],
        default: "LineString",
      },
      coordinates: {
        type: [[Number]],
        required: true,
        validate: {
          validator: (coordinates) =>
            coordinates.length >= 2 &&
            coordinates.every(
              (point) =>
                point.length === 2 &&
                point.every(Number.isFinite) &&
                point[0] >= -180 &&
                point[0] <= 180 &&
                point[1] >= -90 &&
                point[1] <= 90,
            ),
          message: "Route geometry must contain valid [longitude, latitude] points.",
        },
      },
    },
    status: {
      type: String,
      enum: ["open", "cancelled", "completed"],
      default: "open",
      index: true,
    },
    locationSnapshot: {
      type: locationSnapshotSchema,
      default: null,
    },
  },
  { timestamps: true },
);

journeySchema.index({ status: 1, departureAt: 1, seatsAvailable: 1 });

export default mongoose.model("Journey", journeySchema);
