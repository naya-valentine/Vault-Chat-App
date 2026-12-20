import HealthStatus from './components/HealthStatus'
import Login from './pages/Login'
import Rooms from './pages/Rooms'
import {Routes, Route} from 'react-router-dom'
export default function App() {
    return(
        <Routes>
            <Route path='/login' element={<Login />}/>
            <Route path='/rooms' element={<Rooms />}/>
            <Route path='/health' element={<HealthStatus/>}/>
        </Routes>
            
        
    )
}