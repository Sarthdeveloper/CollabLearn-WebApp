import React from 'react'
import Login from './pages/Login/Login'
import { Routes, Route ,Navigate} from 'react-router-dom'
import ChatRoom from './pages/ChatRoom/ChatRoom'
import ProtectedRoute from './components/protectedRoute'


const App = () => {
  
  return (
    <div>
      <Routes>
       
        <Route path="/" element={<Navigate to="/login" />} />
         <Route path="/login" element={<Login />} />
         <Route path="/chat" element={<ProtectedRoute><ChatRoom /></ProtectedRoute>} />

      </Routes>
    </div>
  )
}

export default App
