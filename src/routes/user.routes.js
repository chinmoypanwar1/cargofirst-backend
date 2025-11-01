import { Router } from "express";
import { getUser, loginUser, logoutUser, refreshAccessToken, registerUser } from "../controllers/user.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", registerUser)
router.post("/login", loginUser)
router.post("/logout", verifyJWT, logoutUser)
router.post("/refreshAccessToken", refreshAccessToken)
router.get("/getUser", verifyJWT, getUser)

export default router;
