const userModel = require('../model/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../model/tokenBlackListing.model')
const { sendEmail } = require('../services/email.service');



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

async function registerController(req , res) {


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


    const token = await jwt.sign({id : user._id , userName : user.userName , email: user.email} , process.env.jwt_SECRET , {expiresIn : '1d'})

    res.cookie('token' , token);


            // Send registration welcome email
            
            try {
                await sendEmail({
                    to: user.email,
                    subject: "Welcome to InterviewIQ AI!",
                    html: `
                        <div style="font-family: Arial, sans-serif; padding: 20px;">
                            <h1 style="color: #2563eb;">
                                Welcome to InterviewIQ AI!
                            </h1>
    
                            <h2>Hello ${user.userName}!</h2>
    
                            <p>
                                Thank you for joining InterviewIQ AI.
                                Your account has been successfully created.
                            </p>
    
                            <p>
                                Start preparing for your interviews
                                and improve your career opportunities
                                with AI-powered insights.
                            </p>
    
                            <h3>Best regards,</h3>
                            <p>InterviewIQ AI Team</p>
                        </div>
                    `
                });
    
            } catch (emailError) {
                console.error("Welcome email could not be sent:", emailError);
            }


    return res.status(201).json({
        message : 'user register successfully',
        userDetails : {
            user_id : user._id,
            user_name : user.userName,
            user_email : user.email,
        },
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


async function loginController(req, res) {

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(401).json({
                message: 'Email or password is not provided'
            });
        }

        const normalizedEmail = email.trim();

        const user = await userModel.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(400).json({
                message: 'This user does not exist. Please register yourself.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Password is not correct for this email'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                userName: user.userName,
                email: user.email
            },
            process.env.jwt_SECRET,
            { expiresIn: '1d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        return res.status(200).json({
            message: 'You have logged in successfully',
            userDetails: {
                username: user.userName,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Something went wrong during login',
            error: error.message
        });
    }
}





/**
 * @route   GET /api/auth/logout
 * @desc    Logout the currently authenticated user.
 * @access  Private
 *
 * @function logoutController
 * @param   {Object} req - Express request object.
 * @param   {Object} res - Express response object.
 *
 * @description
 * 1. Extracts the JWT token from the request cookies.
 * 2. Verifies and decodes the JWT token.
 * 3. Adds the token to the blacklist collection.
 * 4. Stores the token's expiration date for automatic cleanup.
 * 5. Clears the authentication cookie.
 * 6. Sends a successful logout response.
 */

async function logoutController(req , res) {

    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({
            message : 'Unauthorized , there is no token in the request'
        })
    }

    if(token){
        await tokenBlacklistModel.create({token : token , expiresAt : new Date(Date.now() + 1000 * 60 * 60 * 24)});
    }

    res.clearCookie('token');

    return res.status(200).json({
        message : 'You have logged out successfully'
    });
}




/**
 * @route   GET /api/auth/me
 * @desc    Get the currently authenticated user's details.
 * @access  Private
 *
 * @function getMeController
 * @param   {Object} req - Express request object.
 * @param   {Object} res - Express response object.
 *
 * @description
 * 1. Retrieves the authenticated user's ID from the request.
 * 2. Finds the user in the database using their ID.
 * 3. Checks whether the user exists.
 * 4. Returns the user's details in the response.
 *
 * @returns {Object} User details and success message.
 */


async function getMeController(req , res) {


    const user = await userModel.findById(req.user.id)

    return res.status(200).json({
        message : "User  detailed fetched successfully",
        userDetails : {
            id : user._id,
            name : user.userName,
            email : user.email,
        }
    })
}



module.exports = { registerController , loginController , logoutController , getMeController};