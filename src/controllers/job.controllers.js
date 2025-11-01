import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Job } from "../models/job.models.js";

const postJob = asyncHandler(async (req, res) => {
  const { title, description, lastDate, companyName } = req.body;

  if (
    [title, description, lastDate, companyName].some(
      (field) => !field || field.trim() === ""
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  const existedJob = await Job.findOne({
    title: title,
    createdBy: req.user._id,
  });

  if (existedJob) {
    throw new ApiError(409, "You have already posted a similar job.");
  }
  const job = await Job.create({
    title,
    description,
    lastDate,
    companyName,
    createdBy: req.user._id,
  });

  if (!job) {
    throw new ApiError(500, "Failed to create job");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, job, "Job posted successfully"));
});

const allJob = asyncHandler(async (req, res) => {

  const jobs = await Job.find({ createdBy: req.user._id }).sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, jobs, "Jobs fetched successfully"));
});

export { postJob, allJob };

