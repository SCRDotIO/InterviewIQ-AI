import axios from 'axios';


const api = axios.create({
    baseURL : 'http://localhost:5000',
    withCredentials: true,
})





/**
 * @description Service to generate interview report based on user selfDescription , resume and jobDescription.
 * esc
 */
export const generateInterviewReport = async ({ jobDescription , selfDescription , resume }) =>{

    try {
        
        const formData = new FormData();
    
        formData.append('jobDescription' , jobDescription);
        formData.append('selfDescription' , selfDescription);
        formData.append('resume' , resume);
    
        const response = await api.post('/api/interview/generate' , formData )
    
    
        return response.data;

    } catch (error) {
        console.error("Generate Report API Error:", error.response?.data || error.message);

        throw error;
    }
}





/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) =>{

    try {
        
        const response = await api.get(`/api/interview/report/${interviewId}`)
        
        return response.data;
        
    } catch (error) {
        console.error("Get interview report by id API Error:", error.response?.data || error.message);

        throw error;
    }

}




/**
 * 
 * @description Service to get all interview report of logged in user.
 */
export const getAllInterviewReports = async () =>{

    try {
        const response = await api.get('/api/interview/get_all');
    
        return response.data;
        
    } catch (error) {
        console.error("Get all interview reports API Error:", error.response?.data || error.message);

        throw error;
    }

}



/**
 * @description Generates a resume PDF for a specific interview report.
 * @param {string} params.interviewId - Unique ID of the interview report.
 */
export async function generateResumePdf({ interviewId }) {

    try {
        
        const response = await api.get(`/api/interview/resume/pdf/${interviewId}`, null,
            {
                responseType: "blob",
                withCredentials: true,
            }
        );
    
        return response.data;

    } catch (error) {

    if (error.response?.data instanceof Blob) {
        const errorText = await error.response.data.text();
        console.error("Backend error:", errorText);
    } else {
        console.error("Download error:", error);
    }

    throw error;
    }

}