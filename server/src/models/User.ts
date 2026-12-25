import { model, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    role: {
      type: String,
      enum: ["admin", "accountant", "manager", "employee"],
      default: "employee"
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Automatically infer TypeScript type
export type User = InferSchemaType<typeof userSchema>;
const UserModel = model<User>('User', userSchema);
export default UserModel;

