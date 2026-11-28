import "./auth.form.scss";
import  { Link } from "react-router";
import { useState } from "react";
import {useAuth} from "../Hooks/useAuth";
import { useNavigate } from "react-router";


const Register = () =>{

    const navigate = useNavigate()

    const { handleRegister , loading } = useAuth()  // calling useAuth

    const [userName , setUserName] = useState('')
    const [email , setEmail] = useState('')
    const [password , setPassword] = useState('')
    

    const handleSubmit = async (e) => {

        e.preventDefault();

        //const formData = new FormData(e.target);
        // const values = Object.fromEntries(formData.entries());
        // console.log(values);

        await handleRegister({ userName , email , password })

        navigate('/')
        
    };


    if(loading){

        return (
            <main><h1>LOADING......</h1></main>
        )
    }

    return (

        <main>

            <div className="form-container">

                <h1>Register</h1>

                <form
                onSubmit={handleSubmit}
                >


                    <div className="input-group">
                        <label htmlFor="Name">Name</label>
                        <input 
                        onChange={(e) =>{setUserName(e.target.value)}}
                        type="text" id="Name" name="Name" placeholder="Enter your name" />
                    </div>

                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input 
                        onChange={(e) =>{setEmail(e.target.value)}}
                        type="email" id="email" name="email" placeholder="Enter your email address" />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input 
                        onChange={(e) =>{setPassword(e.target.value)}}
                        type="password" id="password" name="password" placeholder="Enter your password" />
                    </div>

                    <button className="button primary-button">Register</button>

                </form>

                <p>Already have an account? <Link to={"/login"}>Login</Link></p>

            </div>

        </main>
    )
}

export default Register;

