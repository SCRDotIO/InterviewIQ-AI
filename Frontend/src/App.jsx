import { Routes, Route } from 'react-router';
import Login from './feature/Auth/pages/Login';
import Register from './feature/Auth/pages/Register';
import Home from './feature/Interview/pages/Home';
import { AuthProvider } from './feature/Auth/auth.context';
import Protected from '../src/feature/Auth/components/Protected';
import Interview from './feature/Interview/pages/Interview';
import { InterviewProvider } from '../src/feature/Interview/interview.context';

function App() {

    return (

        <AuthProvider>

            <InterviewProvider>

                <Routes>
                    <Route path="/" element={<Protected> <Home/> </Protected>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/interview/report/:interviewId"element={<Protected> <Interview/> </Protected>}/>
                </Routes>

            </InterviewProvider>


        </AuthProvider>
        
    );
}

export default App;
