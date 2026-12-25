import mongoose, { Schema } from "mongoose";

const expenseSchema = new Schema(
  {
    expenseId: {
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

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: [
        "Rent",
        "Electricity",
        "Internet",
        "Travel",
        "Stationery",
        "Maintenance",
        "Employee Expenses",
        "Miscellaneous"
      ],
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Bank", "Card"],
      required: true
    },

    gstApplicable: {
      type: Boolean,
      default: false
    },

    gstRate: {
      type: Number,
      default: 0
    },

    gstAmount: {
      type: Number,
      default: 0
    },

    totalAmount: {
      type: Number,
      required: true
    },

    billReference: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

expenseSchema.index(
  { user: 1, expenseId: 1 },
  { unique: true }
);

export default mongoose.model("Expense", expenseSchema);
