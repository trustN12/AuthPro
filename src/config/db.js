import mongoose from "mongoose";

 
const connectDB = async () => {
   try {
     //! Check whether MongoDB URI exists
     if(!process.env.MONGODB_URI){
       throw new error("MongoDb URI is missing in env file!!");
     }

     //todo: Connect to MongoDB Atlas
     const connection = await mongoose.connect(process.env.MONGODB_URI);

     console.log(`Mongodb Connected Successfully: ${connection.connection.host}`);
     

   } catch (error) {
     console.error("MongoDb Connection failed:", error.message);
     throw error;
   }
};

export default connectDB;




// Understand this code
//! What is mongoose.connect()?

//? It establishes a connection between our Node.js application and the MongoDB database.

//! What is async?

//? It allows us to use asynchronous operations inside our function.

//! What is await?

//? It waits for the database connection attempt to finish before moving to the next line.

//! Why are we using try...catch?

/* If MongoDB connection fails, the catch block handles the error and displays its message.

We are not going to start our backend until the database connection succeeds.*/