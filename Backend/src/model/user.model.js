const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
    userName : {
        type : String,
        unique : [true , 'This userName has already been taken'],
        required : [true , 'userName can not be empty'],
    },
    email : {
        type : String,
        unique : [true , 'This email has already been taken'],
        required : [true , 'Email can not be empty'],
    },
    password : { 
        type : String,
        unique : [true , 'This password has already been taken'],
        required : [true , 'Password can not be Empty'],
    }
} , {timestamps : true});


const userModel = mongoose.model('user' , userSchema);

module.exports = userModel;