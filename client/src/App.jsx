import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewRecord from './pages/NewRecord.jsx';
import EditRecord from './pages/EditRecord.jsx';
import MyRecords from './pages/MyRecords.jsx';
import ReviewQueue from './pages/ReviewQueue.jsx';
import RecordHistory from './pages/RecordHistory.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/records/new" element={<NewRecord />} />
                    <Route path="/records/:id/edit" element={<EditRecord />} />
                    <Route path="/records" element={<MyRecords />} />
                    <Route path="/review" element={<ReviewQueue />} />
                    <Route path="/records/:id/history" element={<RecordHistory />} />
                    <Route path="/" element={<Dashboard />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
