import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedAdminRoute from "./auth/ProtectedAdminRoute";
import AccessDenied from "./auth/AccessDenied";
import DepartmentPortalDemo from "./auth/DepartmentPortalDemo";
import { HospitalProvider } from "./context/HospitalContext";
import Login from "./assets/login/login";
import DoctorPortal from "./assets/doctor/DoctorPortal";
import LabPortal from "./lab/lab";
import PharmacyPortal from "./pharm";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import Doctors from "./admin/Doctors";
import Lab from "./admin/Lab";
import Pharmacy from "./admin/Pharmacy";
import Reception from "./admin/Reception";
import Patients from "./admin/Patients";
import Nurses from "./admin/Nurses";
import Reports from "./admin/Reports";
import Notifications from "./admin/Notifications";
import Settings from "./admin/Settings";
import "./styles/admin.css";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <HospitalProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/access-denied" element={<AccessDenied />} />
            <Route path="/department-portal" element={<DepartmentPortalDemo />} />
            <Route path="/lab" element={<LabPortal />} />
            <Route path="/doctor/*" element={<DoctorPortal />} />
            <Route path="/pharmacy" element={<PharmacyPortal />} />

            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="doctors" element={<Doctors />} />
              <Route path="lab" element={<Lab />} />
              <Route path="pharmacy" element={<Pharmacy />} />
              <Route path="reception" element={<Reception />} />
              <Route path="patients" element={<Patients />} />
              <Route path="nurses" element={<Nurses />} />
              <Route path="reports" element={<Reports />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </HospitalProvider>
    </AuthProvider>
  );
}

export default App;
