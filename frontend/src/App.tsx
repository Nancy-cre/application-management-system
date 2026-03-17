import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ApplicationList from './pages/ApplicationList'
import ApplicationDetail from './pages/ApplicationDetail'
import ApplicationNew from './pages/ApplicationNew'

function App() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <header className="app-header">
          <span className="app-header__title">申請管理システム</span>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/applications" replace />} />
            <Route path="/applications" element={<ApplicationList />} />
            <Route path="/applications/new" element={<ApplicationNew />} />
            <Route path="/applications/:id" element={<ApplicationDetail />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
