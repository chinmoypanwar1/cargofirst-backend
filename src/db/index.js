import mongoose from "mongoose";

const connectDB = async () => {

  try {

    const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}`)
    console.log(`MONGODB Connection Established ${connectionInstance.connection.host}`)

  } catch (error) {

    console.log("MONGODB_Connection Failed");
    process.exit(1);

  }

}

export default connectDB;
