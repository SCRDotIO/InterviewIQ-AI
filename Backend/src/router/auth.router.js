const express = require('express');
const authController = require('../controller/auth.controller');
const authMiddleWares = require('../middlewares/auth.middleware')


const router = express.Router();


// Route for registering a new user.
// Delegates registration logic to registerController.
router.post('/register' , authController.registerController);



// Route for logging in a user.
// Delegates login logic to loginController.
router.post('/login' , authController.loginController);



// Route for logging out a user.
// Delegates logout logic to logoutController.
router.get('/logout' , authController.logoutController);



// Route for get-me a user.
// Delegates get-me logic to get-MeController.
router.get('/get-me' , authMiddleWares.verifyToken , authController.getMeController);


module.exports = router;