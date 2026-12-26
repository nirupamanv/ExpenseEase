import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ["income", "expense"],
    required: true
  },
  amountMinor: {
    type: Number,
    required: true,
    min: 1,
    validate: Number.isSafeInteger
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 160
  },
  date: {
    type: Date,
    required: true
  }
}, { timestamps: true });

transactionSchema.index({ userId:  1, date: -1 });

export default mongoose.model("Transaction", transactionSchema);

