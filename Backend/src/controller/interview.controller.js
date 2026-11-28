const pdfParse = require('pdf-parse');
const { GenerateInterviewReport , CreateResumePdf } = require('../services/ai.service');
const InterviewReportModel = require('../model/interviewReport.model');



/**
 * @description Controller to generate interview report based on user self description  , resume and job description.
 */
async function generateInterviewReportController(req , res){

  console.log("FILE:", req.file);
  console.log("BODY:", req.body);

  if (!req.file) {
    return res.status(400).json({
      message: "Resume file not received",
      expectedField: "resume"
    });
  }

  try {

    const  resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()  // pdf-parse for pdf to text reading
  
    const { selfDescription , jobDescription } = req.body;
  
    const interviewReportByAi =  await GenerateInterviewReport({
  
      resume : resumeContent.text,
      selfDescription,
      jobDescription,

    })

    console.log("AI RESPONSE:");
    console.dir(interviewReportByAi, { depth: null });

    console.log("Technical Questions:", Array.isArray(interviewReportByAi.technicalQuestions));

    console.log("First Question:", interviewReportByAi.technicalQuestions?.[0]);

    console.log("Is First Question Object:", typeof interviewReportByAi.technicalQuestions?.[0] === "object");
  
   const interviewReport = await InterviewReportModel.create({
  
    user : req.user.id,
    resume : resumeContent.text,
    selfDescription,
    jobDescription,
    ...interviewReportByAi,
      
   })
  
   // Check the actual AI response
  // console.log("AI RESPONSE:", JSON.stringify(interviewReportByAi, null, 2));
  
  // // Check individual data types
  // console.log(
  //     "Technical Questions:",
  //     Array.isArray(interviewReportByAi.technicalQuestions)
  // );
  
  // console.log(
  //     "First Technical Question:",
  //     interviewReportByAi.technicalQuestions[0]
  // );
  
  
   res.status(201).json({
     message : 'Interview report generated successfully',
     interviewReport
   })
    
  } 
  catch (error) {
    console.error("Interview Report Error:", error);

    res.status(500).json({
        message: "Failed to generate interview report",
        error: error.message
    });
  }



  // Destructuring all ...interviewReportByAi by ... rest operater

}



/**
 * @description Controller to get interview report by interviewId.
 */

async function getInterviewReportByIdController(req , res){
  
  const {interviewId} = req.params

  const interviewReport = await InterviewReportModel.findOne({ _id : interviewId , user : req.user.id})

  if(!interviewReport){
    return res.status(404).json({
      message : 'Interview report not found.'
    })
  }

  res.status(200).json({
    message : 'Interview report fetched successfully',
    interviewReport
  })
}




/**
 * @description Get all interview reports of logged-in user.
 */
async function getAllInterviewReportController(req, res) {

  try {

      const interviewReports = await InterviewReportModel
          .find({ user: req.user.id })
          .sort({ createdAt: -1 })
          .select('-resume -selfDescription -jobDescription -__v');

      return res.status(200).json({

          success: true,

          message: 'Interview reports fetched successfully',

          interviewReports

      });

  } catch (error) {

      console.error('Get All Reports Error:', error);

      return res.status(500).json({

          success: false,

          message: 'Failed to fetch interview reports',

          error: error.message

      });

  }

}


/**
 * @description Controller to generate resume Pdf based on user resume , selfDescription , jobDescription 
 */


async function generateResumePdfController(req, res) {

  try {

      const { interviewId } = req.params;

      // Find interview report belonging to logged-in user

      const interviewReportExist = await InterviewReportModel.findOne({
          _id: interviewId,
          user: req.user.id
      });

      if (!interviewReportExist) {
          return res.status(404).json({
              message: 'Interview report not found'
          });
      }

      const { resume, selfDescription, jobDescription } = interviewReportExist;
      

      // Generate PDF
      const pdfBuffer = await CreateResumePdf({ resume, selfDescription, jobDescription });


      // Send PDF to frontend

      res.set({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="resume_${interviewId}.pdf"`,
          'Content-Length': pdfBuffer.length
      });

      return res.send(pdfBuffer);

  } catch (error) {

      console.error('Resume PDF Controller Error:', error);

      return res.status(500).json({
          message: 'Failed to generate resume PDF',
          error: error.message
      });
  }
}





module.exports = { generateInterviewReportController , getInterviewReportByIdController , getAllInterviewReportController , generateResumePdfController};