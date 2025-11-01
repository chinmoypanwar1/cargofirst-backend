import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { postJob, allJob } from "../controllers/job.controllers.js";

const router = Router();

router.post("/postJob", verifyJWT, postJob);
router.get("/allJob", verifyJWT, allJob);

export default router;
