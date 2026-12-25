import mongoose, { Schema } from "mongoose";

const transactionSchema = new Schema(
  {
    transactionId: {
      type: String,
      required: true
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    transactionType: {
      type: String,
      enum: ["Income", "Expense", "Purchase Payment"],
      required: true
    },

    description: {
      type: String,
      required: true
    },

    reference: {
      type: String,
      default: ""
    },

    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Bank", "Card"],
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    remarks: {
      type: String,
      default: ""
    },

    purchase: {
      type: Schema.Types.ObjectId,
      ref: "Purchase",
      default: null
    }
  },
  { timestamps: true }
);

transactionSchema.index(
  { user: 1, transactionId: 1 },
  { unique: true }
);

export default mongoose.model("Transaction", transactionSchema);
