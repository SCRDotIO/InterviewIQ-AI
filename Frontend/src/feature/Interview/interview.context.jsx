import { createContext, useState } from "react";


export const InterviewContext = createContext();


export const InterviewProvider = ({children}) =>{

    const [loading , setLoading] = useState(false)

    const [report , getReportId] = useState(null)

    const [reports , getReports] = useState([])


    return (
        <InterviewContext.Provider value={{ loading , setLoading , report , getReportId , reports ,  getReports }}>
            {children}
        </InterviewContext.Provider>
    )

}