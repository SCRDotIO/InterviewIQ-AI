import { generateInterviewReport , getInterviewReportById , getAllInterviewReports , generateResumePdf } from '../services/interview.api';
import { useContext , useCallback } from 'react';
import { InterviewContext } from '../interview.context'



export const useInterview = () =>{


    const context = useContext(InterviewContext)



    if(!context){
        throw new Error(' useInterview must be used within an interviewProvider ')
    }



    const { loading , setLoading , report , getReportId , reports , getReports } = context;




    const generateReport = async({ jobDescription , selfDescription ,resume}) =>{

        setLoading(true)

        try {

            const response = await generateInterviewReport({ jobDescription , selfDescription ,resume })

            getReportId(response.interviewReport)

            return response.interviewReport;
            
        } catch (error) {
            console.error('Generate Report Error:' , error)
            throw error;
        }

        finally{
            setLoading(false)
        }

    }


    const getReportById = async(interviewId) =>{

        setLoading(true)

        try {
            
            const response = await getInterviewReportById(interviewId)

            getReportId(response.interviewReport);

            return response.interviewReport;

        } catch (error) {
            console.error('Get Report Error:', error);
            throw error;
        }

        finally{
            setLoading(false);
        }

    }



    const getAllReports = useCallback(async () => {

        setLoading(true);
    
        try {
    
            const response = await getAllInterviewReports();
    
            getReports(response.interviewReports || []);
    
            return response.interviewReports || [];
    
        } catch (error) {
    
            console.error('Get All Reports Error:', error);
            throw error;
    
        } finally {
    
            setLoading(false);
    
        }
    
    }, [setLoading, getReports]);


    const getResumePdf = async ({ interviewId }) => {
        try {
            const pdfBlob = await generateResumePdf({ interviewId });
    
            const url = window.URL.createObjectURL( new Blob([pdfBlob], { type: "application/pdf" }));
    
            const link = document.createElement("a");
            link.href = url;
            link.download = `resume_${interviewId}.pdf`;
    
            document.body.appendChild(link);
            link.click();
            link.remove();
    
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
            }, 1000);
    
        } catch (error) {
            console.error("Resume PDF download failed:", error);
    
            if (error.response?.data instanceof Blob) {
                const errorMessage = await error.response.data.text();
                console.error("Backend response:", errorMessage);
            }
    
            throw error;
        }
    };

    return { loading , setLoading , report , getReportId , reports , getReports , generateReport , getReportById , getAllReports , getResumePdf }
}