import { useContext , useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login , register , logout } from '../services/auth.api'
import { get_me } from '../services/auth.api'


export const useAuth = () =>{
    
    const context = useContext(AuthContext)

    const {user , setUser , loading , setLoading} = context
    


    const handleLogin = async ({ email, password }) => {

        setLoading(true);
    
        try {

            const data = await login({ email, password });
    
            setUser(data.userDetails);
    
            return data;

        } catch (error) {
            alert(
                "Login error:",
                error.response?.data?.message || error.message
            );
    
            throw error;
        } finally {
            setLoading(false);
        }
    };
    



    const handleRegister = async ({ userName , email , password })=>{
 
        setLoading(true)

        try {

            const data = await register({userName , email , password})

            setUser(data.userDetails)
            
        } 
        catch (error) {

            console.log(`The error for handleRegister Api is ${error}`)
        }

        finally{
            setLoading(false)
        }
        
    }



    const handleLogout = async ()=>{

        setLoading(false)

        try {

            const data = await logout()

            setUser(null)
        } 
        catch (error) {
            console.log(`The error for handleLogout is ${error}`)
        }

        finally{
            setLoading(false)
        }
        
    }



    useEffect(()=>{

        const getAndSetUser = async() =>{

            try {
                
                const data = await get_me()
                
                setUser(data.userDetails)

            } 
            catch (error) {
                console.log(`The error in useAuth file ${error}`)
            }

            finally{
                setLoading(false)
            }

        
        }


        getAndSetUser()


    },[])


    return { user , loading , handleRegister , handleLogin , handleLogout }
}