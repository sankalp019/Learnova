// App.jsx – StartStudy routes
import { Navigate, Route, Routes } from 'react-router'
import AppShell from './layouts/AppShell'
import Home from './pages/Home'
import Focus from './pages/Focus'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="learning" element={<ComingSoon title="Learning" stage={5} description="A concept map and learning path built from your subjects and study history." />} />
        <Route path="practice" element={<ComingSoon title="Practice" stage={7} description="Practice questions for your subjects. The first version uses clearly labelled demo data." />} />
        <Route path="mastery" element={<ComingSoon title="Mastery" stage={7} description="A detailed view of how well you know each topic. A summary will also sit at the top of Home." />} />
        <Route path="coach" element={<ComingSoon title="Coach" stage={6} description="An AI study coach that answers using your real study history." />} />
      </Route>
      <Route path="focus" element={<Focus />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
