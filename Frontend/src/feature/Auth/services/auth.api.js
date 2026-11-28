import axios from 'axios';


// creating a axios instant for repetative lines

const api = axios.create({

    baseURL:"http://localhost:5000",


    withCredentials:true,
    // with axios.post the backend api would not set token in cookie because server does not allow that,that is why use withCredentials:true to set token in cookie
})

export async function register({userName , email , password}){

    // Some error may occur that is why we used try catch here
    try {

        const response = await api.post("/auth/api/register" , {
            userName , email , password
        })

        return response.data;
        
    } 
    catch (error) {

        console.log(`The register error is ${error}`)
    }

    
}



export async function login({email , password}){

    try {

        const response = await api.post('/auth/api/login' , {
            email , password
        })
        
        return response.data;
    } 


//  response    	Complete Axios response object
// response.data	Data sent by your backend
// response.status	HTTP status code (200, 400, 401, etc.)
// response.headers	Response headers

// Remember:  Axios automatically puts the backend's response body inside the data property.


    catch (error) {
        console.log(`Login Api error is ${error}`)
        throw error;
    }
}



export async function logout(){
    try {

        const response = await api.get('/auth/api/logout')

        return response.data;
        
    } catch (error) {
        console.log(`The error is ${error}`)
    }
}


export async function get_me() {
    
    try {

        const response = await api.get('/auth/api/get-me')

        return response.data;
        
    } catch (error) {
        console.log(`The error is ${error}`)
    }
}


