import e from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { ApiError } from "./utils/ApiError.js";

const app = e();

app.use(cors({
    origin : process.env.CORS_ORIGIN,
    credentials : true
}));

app.use(e.json({limit : "25mb"}))
app.use(e.urlencoded({extended : true, limit : "25mb"}))
app.use(cookieParser())

// Import routers
import userRouter from "./routes/user.routes.js"
import jobRouter from "./routes/job.routes.js"

app.use("/api/users", userRouter);
app.use("/api/jobs", jobRouter);

// Global error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: err.success,
            message: err.message,
            errors: err.errors
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
});

export default app;
