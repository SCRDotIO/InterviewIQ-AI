const express = require('express')
const authMiddleWares = require('../middlewares/auth.middleware')
const interviewController = require('../controller/interview.controller')
const upload = require('../middlewares/file.middleware')


const interviewRouter = express.Router();



/**
 * @route Post /api/interview/
 * @description Generate the new interview report on the basis of user selfdescription , resume Pdf and jobdescription 
 * @access private
 */
interviewRouter.post('/generate' , authMiddleWares.verifyToken , upload.single('resume') , interviewController.generateInterviewReportController);




/**
 * @route Get /api/interview/report/:interviewId
 * @description get interview report by interviewId
 * @access private
 */
interviewRouter.get('/report/:interviewId' , authMiddleWares.verifyToken , interviewController.getInterviewReportByIdController)





/**
 * @route Get /api/interview/
 * @description Get all interview report of logged in user.
 * @access private
 */
interviewRouter.get('/get_all' , authMiddleWares.verifyToken , interviewController.getAllInterviewReportController)




/**
 * @route Get /api/interview/resume/pdf
 * @description Generate resume pdf on the basis of user self Description , resume , job Description 
 * @access private  
 */
interviewRouter.get('/resume/pdf/:interviewId' , authMiddleWares.verifyToken , interviewController.generateResumePdfController)




module.exports = interviewRouter;