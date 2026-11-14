const mongoose = require('mongoose');

async function connectDB() {

    if(!process.env.mongo_URI){
        throw new Error('the mongo_URI is not defined in .env file , please check');
    }

    try {

        await mongoose.connect(process.env.mongo_URI);
        console.log('MongoDB connected successfully with database');
    } 
    catch (error) {
        console.log('MongoDB connection failed' , error);
    }
    
}


module.exports = connectDB;