// requiring express
const express = require('express');


// requiring cookie-parser
const cookieParser = require('cookie-parser');



// requiring all the authRouters from ./routers/auth.routers.js
const authRouter = require('./router/auth.router');





// creating server instance using express
const app = express(); 


// executing express.json() middleware for json data
app.use(express.json());

// executing  cookie-parser
app.use(cookieParser());




// authRouters
app.use('/api/auth' , authRouter)






// exporting app
module.exports = app;


