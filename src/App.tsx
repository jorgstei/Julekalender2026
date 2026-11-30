import { Navigate, Route, Routes } from 'react-router'
import Calendar from './components/Calendar.tsx'
import DayView from './components/DayView.tsx'
import Snow from './components/Snow.tsx'

export default function App() {
  return (
    <>
      <Snow />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Calendar />} />
          <Route path="/luke/:day" element={<DayView />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  )
}
