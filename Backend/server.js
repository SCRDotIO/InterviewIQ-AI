//requiring dotenv and config it
require('dotenv').config();

// requiring connectDB from cofig folder for connecting database
const connectDB = require('./src/config/database')


// requiring app 
const app = require('./src/app');


//calling connectDB()
connectDB();








const port = process.env.port || 3000;

// listening to the port
app.listen(port , () => { console.log(`Server running at:${port}`);})
   .on('error', (err) => { console.log("Server error:", err);});

