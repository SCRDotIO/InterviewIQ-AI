const mongoose = require('mongoose');

/**
 * -Job Interview Report Schema :string
 * -resume text : string
 * -Self description : string
 * 
 * matching score : {
 *                  type : Number,
 *                  min : 0,
 *                 max : 100
 *               }
 * 
 * -Technical questions : [{
 *                           question : "",
 *                           answer : "",
 *                           intention : ""
 *                         }]
 * -Behavioral Questions : [{
 *                           question : "",
 *                           answer : "",
 *                           intention : ""
 *                         }]
 * -Skill gaps : [{
 *                   skill : "",
 *                   severity : {
 *                    type : String,
 *                    enum : ["low", "medium", "high"]
 *                   }
 *                 }]
 * -Preparation plan : [{
 *                       day : Number,
 *                       focus : string,
 *                       task : [{}]
 *                     }] 
 */
  


const technicalQuestionSchema = new mongoose.Schema({
  // Technical Questions
  question: {
    type: String,
    required: [true, "Technical question is required"]
  },
  answer: {
    type: String,
    required: [true, " answer is required"]
            },
  intention: {
     type: String,
     required: [true, "Intention is required"]
  }
},{
  _id: false 
  // _id : false , means it will not create a new _id for each technical question  
})


const BehavioralQuestionSchema = new mongoose.Schema({
      // Behavioral Questions
            question: {
                type: String,
                required : [true , "Behavioral question is required"],
            },
            answer: {
                type: String,
                required: [true, "Answer is required"]
            },
            intention: {
                type: String,
                required: [true, "Intention is required"]
            }
          },{
            _id : false
          })
          
          
 const SkillGapSchema = new mongoose.Schema({
            // Skill Gaps
            skill: {
                type: String,
                required: [true, "Skill is required"]
            },
            severity: {
                type: String,
                enum: ["low", "medium", "high"],
                required : [true , "Severity is required"]
            }
},{
  _id : false
})


const PreparationPlanSchema = new mongoose.Schema({
  // Preparation Plan
  day: {
          type: Number,
          required: [true, "Day is required"]
        },
  focus: {
          type: String,
          required: [true, "Focus is required"]
      },
  task: [{
          type: String,
          required: [true, "Task is required"]
      }]
},{
  _id : false
})


const interviewReportSchema = new mongoose.Schema({

    // Job Interview Report
    jobDescription: {
        type: String,
    },
    // Resume Text
    resume: {
        type: String,
    },
    // Self Description
    selfDescription: {
        type: String,
    },
    // Matching Score
    matchingScore: {
        type: Number,
        min: 0,
        max: 100
    },

    technicalQuestions: [technicalQuestionSchema],
    behavioralQuestions: [BehavioralQuestionSchema],
    skillGaps: [SkillGapSchema],
    preparationPlan: [PreparationPlanSchema],
    user : {
      type : mongoose.Schema.Types.ObjectId,
      ref : "user",
      required : true,
    },
    title : {
      type : String,
      required : [true , 'Job title is required']
    }

  }, 
  { timestamps: true }
);

const InterviewReportModel = mongoose.model( "InterviewReport", interviewReportSchema );

module.exports = InterviewReportModel;