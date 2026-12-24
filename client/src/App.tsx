import HealthStatus from './components/HealthStatus'
import Login from './pages/Login'
import Rooms from './pages/Rooms'
import {Routes, Route} from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Register from './pages/Register'
import RoomChat from './pages/RoomChat'
export default function App() {
    return(
        <Routes>
            <Route path='/login' element={<Login />}/>
            <Route path='/health' element={<HealthStatus/>}/>
            <Route path='/register' element={<Register />}/>
            <Route path='/rooms' element={<ProtectedRoute><Rooms /></ProtectedRoute>}/>
            <Route path='/rooms/:roomId' element={<ProtectedRoute><RoomChat /></ProtectedRoute>} />
        </Routes>
            
        
    )
}