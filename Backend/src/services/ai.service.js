
const { GoogleGenAI } = require("@google/genai");
const { z } = require('zod');
// const { zodToJsonSchema } = require('zod-to-json-schema');
const puppeteer = require('puppeteer');
const fs = require('fs');



const ai = new GoogleGenAI({
    apiKey: process.env.google_gen_ai_key
});


const geminiResponseSchema = {
    type: "OBJECT",
    properties: {
        matchingScore: {
            type: "NUMBER"
        },

        technicalQuestions: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING" },
                    answer: { type: "STRING" },
                    intention: { type: "STRING" }
                },
                required: ["question", "answer", "intention"]
            }
        },

        behavioralQuestions: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING" },
                    answer: { type: "STRING" },
                    intention: { type: "STRING" }
                },
                required: ["question", "answer", "intention"]
            }
        },

        skillGaps: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    skill: { type: "STRING" },
                    severity: {
                        type: "STRING",
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },

        preparationPlan: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    day: { type: "NUMBER" },
                    focus: { type: "STRING" },
                    task: {
                        type: "ARRAY",
                        items: { type: "STRING" }
                    }
                },
                required: ["day", "focus", "task"]
            }
        },
        title : {
            type : "STRING",
        }
    },
    required: [
        "matchingScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan",
        "title"
    ]
};

const InterviewReportSchema = z.object({

    matchingScore: 
    z.number()
    .min(0)
    .max(100)
    .describe('Matching score between the candidate and the job description, ranging from 0 to 100'),
    
    technicalQuestions: z.array(z.object({
        question: z.string().describe('Technical question can be asked in the interview'),
        answer: z.string().describe('How to answer the technical question , what points to cover , what approach you take etc.'),
        intention: z.string().describe('The interviewer intention behind the technical question')
    })),

    behavioralQuestions: z.array(z.object({
        question: z.string().describe('Behavioral question can be asked in the interview'),
        answer: z.string().describe('How to answer the behavioral question , what points to cover , what approach you take etc.'),
        intention: z.string().describe('The interviewer intention behind the behavioral question')
    })),

    skillGaps: z.array(z.object({
        skill: z.string().describe('Skill gap identified in the candidate'),
        severity: z.enum(["low", "medium", "high"]).describe('Severity of the skill gap')
    })),

    preparationPlan: z.array(z.object({
        day: z.number().describe('Day number of the preparation plan'),
        focus: z.string().describe('Focus area for the day'),
        task: z.array(z.string()).describe('Tasks to be completed on the day')
    })),
    title : z.string().describe('The title of the job for which the interview report generated'),

});


async function GenerateInterviewReport({ resume , selfDescription , jobDescription}){

    try {

        const promt = `

        You are an expert technical interviewer and career evaluator.
        
        Analyze the following candidate's resume, self-description,
        and job description.
        
        Generate a comprehensive interview preparation report.
        
        RESUME:${resume}
        
        SELF DESCRIPTION:${selfDescription}
        
        JOB DESCRIPTION:${jobDescription}
        
        INSTRUCTIONS:
        
        1. matchingScore:
           Calculate a realistic match score from 0 to 100 based
           on the candidate's skills and experience.
        
        2. technicalQuestions:
           Generate at least 10 relevant technical interview questions.
           Each question must include:
           - question
           - detailed answer
           - interviewer intention
        
        3. behavioralQuestions:
           Generate at least 5 behavioral interview questions.
           Each question must include:
           - question
           - suggested answer based on the candidate's profile
           - interviewer intention
        
        4. skillGaps:
           Identify at least 5 skills that are missing or insufficiently
           demonstrated in the resume compared with the job description.
           Assign severity: low, medium, or high.
        
        5. preparationPlan:
           Generate a 7-day preparation plan.
           Each day must include:
           - day
           - focus
           - actionable tasks
        
        IMPORTANT:
        - Do not return empty arrays.
        - Base the report on the provided information.
        - Do not invent experience or skills.
        - Return valid JSON matching the provided schema.
        ;`

        const response = await ai.models.generateContent({

            model: "gemini-4-hydrogen",
            contents : promt,
            config: {
                responseMimeType : 'application/json',
                responseJsonSchema : geminiResponseSchema,

                // zodToJsonSchema(InterviewReportSchema),

            }
            
       })
    
       console.log("RAW GEMINI RESPONSE:", response.text);

       const report = JSON.parse(response.text);

      // Validate the response using  Zod schema
      const validatedReport = InterviewReportSchema.parse(report);

       return validatedReport;
        
       
    } catch (error) {

        console.error("Gemini API Error:", error.message);
    
        if (error.status === 429) {
            throw new Error("Gemini API quota exceeded. Please try again later.");
        }
    
        if (error.status === 503) {
            throw new Error("Gemini service is temporarily unavailable. Please try again.");
        }
    
        if (error instanceof z.ZodError) {
            console.error("Invalid Gemini response:", error.issues);
            throw new Error("Gemini returned data that does not match the expected schema.");
        }
    
        throw error;
    }

}




async function generateResumePdf({ resume , selfDescription , jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe(
            'Complete HTML content of the generated resume'
        )
    });

    const prompt = `
        Generate a professional, ATS-friendly resume for a candidate
        using the following information:

        Resume: ${resume}
        Self Description: ${selfDescription}
        Job Description: ${jobDescription}

        Requirements:
        - Create a professional resume layout.
        - Use clean HTML and CSS.
        - Include relevant skills and experience.
        - Tailor the resume to the job description.
        - Do not invent qualifications or work experience.
        - Use proper HTML structure.
        - Make the resume suitable for PDF conversion.
        - Return a JSON object containing only one field: "html".
    `;

    try {

        const response = await ai.models.generateContent({

            model: process.env.google_model,

            contents: prompt,

            config: {
                responseMimeType: 'application/json',
                responseJsonSchema: z.toJSONSchema(resumePdfSchema)
            }
        });

        // Extract generated JSON
        const generatedResponse = JSON.parse(response.text);

        // Validate generated response
        const validatedResponse = resumePdfSchema.parse(generatedResponse);

        return validatedResponse.html;

    } catch (error) {

        console.error("Resume generation error:", error);

        throw new Error("Failed to generate resume HTML");

    }
}




async function PuppeteerHtmlToPdf(html) {

    const browser = await puppeteer.launch({
        headless: true
    });

    try {

        const page = await browser.newPage();

        await page.setContent(html, {
            waitUntil: 'networkidle0'
        });

        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '15mm',
                bottom: '15mm',
                left: '12mm',
                right: '12mm'
            }
        });

        return pdfBuffer;

    } finally {
        await browser.close();
    }
}


async function CreateResumePdf({ resume , selfDescription , jobDescription }) {

    const html = await generateResumePdf({ resume , selfDescription , jobDescription });

    const pdfBuffer = await PuppeteerHtmlToPdf(html);

    return pdfBuffer;
}


module.exports = { GenerateInterviewReport , CreateResumePdf };


/* const responseSchema = {

    type: Type.OBJECT,

    properties: {

        // Job Interview Report
        jobInterviewReport: {
            type: Type.STRING
        },

        // Resume Text
        resume: {
            type: Type.STRING
        },

        // Self Description
        selfDescription: {
            type: Type.STRING
        },

        // Matching Score
        matchingScore: {
            type: Type.NUMBER
        },

        // Technical Questions
        technicalQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: {
                        type: Type.STRING
                    },
                    answer: {
                        type: Type.STRING
                    },
                    intention: {
                        type: Type.STRING
                    }
                },
                required: ["question", "answer", "intention"]
            }
        },

        // Behavioral Questions
        behavioralQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: {
                        type: Type.STRING
                    },
                    answer: {
                        type: Type.STRING
                    },
                    intention: {
                        type: Type.STRING
                    }
                },
                required: ["question", "answer", "intention"]
            }
        },

        // Skill Gaps
        skillGaps: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    skill: {
                        type: Type.STRING
                    },
                    severity: {
                        type: Type.STRING,
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },

        // Preparation Plan
        preparationPlan: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: {
                        type: Type.NUMBER
                    },
                    focus: {
                        type: Type.STRING
                    },
                    task: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.STRING
                        }
                    }
                },
                required: ["day", "focus", "task"]
            }
        }
    },

    required: [
        "jobInterviewReport",
        "resume",
        "selfDescription",
        "matchingScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan"
    ]
}
;
*/























