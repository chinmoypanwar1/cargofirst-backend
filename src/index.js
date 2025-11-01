import dotenv from "dotenv";
dotenv.config({
  path: "./.env"
})
import app from "./app.js";
import connectDB from "./db/index.js";

connectDB()
  .then(() => {
    console.log("The DB connection is done.")
  })
  .catch((error) => {
    console.log("Mongo DB Connection Failed", error);
  });

export default app;
