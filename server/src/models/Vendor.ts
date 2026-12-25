import mongoose, { Schema } from "mongoose";

const vendorSchema = new Schema(
  {
    vendorId: {
      type: String,
      required: true
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    vendorName: {
      type: String,
      required: true
    },

    contactNumber: {
      type: String,
      required: true
    },

    gstin: {
      type: String,
      default: ""
    },

    registrationStatus: {
      type: String,
      enum: ["Registered", "Unregistered"],
      default: "Unregistered"
    },

    address: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

vendorSchema.index(
  { user: 1, vendorId: 1 },
  { unique: true }
);

export default mongoose.model("Vendor", vendorSchema);
