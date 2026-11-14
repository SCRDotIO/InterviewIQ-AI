const userModel = require('../model/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


/**
 * @controller register
 * @description Handles user registration. Accepts user details (userName, email, password)
 *              in the request body, creates a new user in the database if the userName/email 
 *              are unique, and returns a success or error response.
 * @route POST /api/auth/register
 * @param {Object} req - Express request object
 * @param {Object} req.body - The user registration data
 * @param {string} req.body.userName - The desired user name (must be unique)
 * @param {string} req.body.email - The user's email address (must be unique)
 * @param {string} req.body.password - The user's password (must be unique)
 * @param {Object} res - Express response object
 * @returns {Object} JSON response indicating registration success or failure
 */

async function register(req , res) {

    const {userName , email , password} = req.body;

    if(!userName){
        return res.status(401).json({
            message : 'userName is not given',
        })
    }
    if(!email){
        return res.status(401).json({
            message : 'email is not given',
        })
    }
    if(!password){
        return res.status(401).json({
            message : 'password is not given',
        })
    }

    const isUserAlreadyExist = await userModel.findOne({
        $or : [{userName} , {email}]
    })

    if(isUserAlreadyExist){
        return res.status(400).json({
            message : 'This userName or email already exist try New'
        })
    }

    const hashPassword = await bcrypt.hash(password , 10);

    const user = await userModel.create({
        userName,
        email,
        password : hashPassword,
    });


    const token = await jwt.sign({id : user._id , userName : user.userName} , process.env.jwt_SECRET , {expiresIn : '1d'})

    res.cookie('token' , token);


    return res.status(201).json({
        message : 'user register successfully',
        user : user,
    })

}




/**
 * Controller to authenticate a user and issue a JWT token.
 *
 * @async
 * @function login
 * @param {Object} req - Express request object, expects {userName/email, password} in req.body
 * @param {Object} res - Express response object, sends JWT token as cookie if authenticated
 * @returns {Promise<void>}
 *
 * @example
 * // Sample request body:
 * {
 *   "userName": "alice123",
 *   "password": "plaintextpassword"
 * }
 */

async function login(req , res) {

    const {email , password} = req.body;

    if(!email || !password){
        return res.status(401).json({
            message : 'Email or password is not provided'
        })
    }

    const user = await userModel.findOne({email});

    if(!user){
        return res.status(400).josn({
            message : 'This user does not exist in database'
        })
    }

    const isPasswordValid = await bcrypt.compare(password , user.password);

    if(!isPasswordValid){
        return res.status(401).josn({
            message : 'Password is not correct for this email'
        })
    };

    const token = jwt.sign({id : user._id , userName : user.userName} , process.env.jwt_SECRET , {expiresIn : '1d'})
    

    res.cookie('token' , token)


    return res.status(200).json({
        message : 'You have loggedIn successfully'
    })

}


module.exports = { register , login , };