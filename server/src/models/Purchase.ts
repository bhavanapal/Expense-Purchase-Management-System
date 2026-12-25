import mongoose, { Schema } from "mongoose";

const purchaseSchema = new Schema(
  {
    purchaseId: {
      type: String,
      required: true
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    purchaseDate: {
      type: Date,
      required: true
    },

    vendor: {
      type: Schema.Types.ObjectId,
      ref: "Vendor",
      required: true
    },

    invoiceNumber: {
      type: String,
      required: true
    },

    purchaseCategory: {
      type: String,
      required: true
    },

    gstApplicable: {
      type: Boolean,
      default: false
    },

    taxableAmount: {
      type: Number,
      required: true,
      min: 0
    },

    gstRate: {
      type: Number,
      default: 0
    },

    gstAmount: {
      type: Number,
      default: 0
    },

    invoiceTotal: {
      type: Number,
      required: true
    },

    amountPaid: {
      type: Number,
      default: 0
    },

    balanceDue: {
      type: Number,
      required: true
    },

    paymentStatus: {
      type: String,
      enum: ["Paid", "Partial", "Unpaid"],
      default: "Unpaid"
    }
  },
  { timestamps: true }
);

purchaseSchema.index(
  { user: 1, purchaseId: 1 },
  { unique: true }
);

export default mongoose.model("Purchase", purchaseSchema);
