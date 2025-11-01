import connectDB from "./db/index.js";
import app from "./app.js";
import dotenv from "dotenv";
dotenv.config({
  path: "./.env"
})

connectDB()
  .then(() => {
    console.log(`The app is listening at the port ${process.env.PORT}`);
  })
  .catch((error) => {
    console.log("Mongo DB Connection Failed", error);
  });

export default app;
