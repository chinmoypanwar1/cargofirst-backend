import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      maxlength: 20,
      required: true,
      trim: true
    },
    description: {
      type: String,
      maxlength: 120,
      minLength: 20,
      required: true,
      trim: true
    },
    lastDate: {
      type: Date,
      require: true,
    },
    companyName: {
      type: String,
      maxlength: 20,
      required: true,
      trim: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
)

export const Job = mongoose.model("Job", jobSchema);
