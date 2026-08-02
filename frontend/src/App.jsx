import React, { useState } from 'react'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import PatientSignupPage from './pages/PatientSignupPage'
import DoctorSignupPage from './pages/DoctorSignupPage'
import PatientDashboard from './pages/PatientDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import EmailVerificationPage from './pages/EmailVerificationPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'

function App() {
  const [currentPage, setCurrentPage] = useState('home')

  const navigate = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage navigate={navigate} />
      case 'login':
        return <LoginPage navigate={navigate} />
      case 'patient-signup':
        return <PatientSignupPage navigate={navigate} />
      case 'doctor-signup':
        return <DoctorSignupPage navigate={navigate} />
      case 'patient-dashboard':
        return <PatientDashboard navigate={navigate} />
      case 'doctor-dashboard':
        return <DoctorDashboard navigate={navigate} />
      case 'email-verify':
        return <EmailVerificationPage navigate={navigate} />
      case 'forgot-password':
        return <ForgotPasswordPage navigate={navigate} />
      default:
        return <HomePage navigate={navigate} />
    }
  }

  return (
    <div className="app">
      {renderPage()}
    </div>
  )
}

export default App
