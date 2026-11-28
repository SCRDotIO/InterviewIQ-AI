// requiring express
const express = require('express');

//requiring cors
const cors = require('cors')


// requiring cookie-parser
const cookieParser = require('cookie-parser');


// requiring all the authRouters from ./routers/auth.routers.js
const authRouter = require('./router/auth.router');


// requiring  the interviewRouter from ./routers/interview.routers.js
const interviewRouter = require('./router/interview.router')


// creating server instance using express
const app = express(); 


// executing cors
app.use(cors({
    origin:'http://localhost:5173',  // Frontend Origin or request coming source
    credentials : true,   // Credentials:true for data accessing
}))


// executing express.json() middleware for json data
app.use(express.json());


// executing  cookie-parser
app.use(cookieParser());





// authRouters
app.use('/auth/api' , authRouter)

//interviewRouter
app.use('/api/interview' , interviewRouter)



// exporting app
module.exports = app;


