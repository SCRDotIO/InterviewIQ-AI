//requiring dotenv and config it
require('dotenv').config();


const connectDB = require('./src/config/database')

// requiring app 
const app = require('./src/app');


// requiring connectDB from cofig folder for connecting database
connectDB();


app.listen(process.env.port , () =>{
    console.log(`server is running on port ${process.env.port}`);
})

