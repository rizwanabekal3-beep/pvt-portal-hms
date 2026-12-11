import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./assets/login/login";
import Lab from "./lab/lab";
import DoctorPortal from "./assets/doctor/DoctorPortal";
import Pharmacy from "./pharm";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/lab" element={<Lab />} />
        <Route path="/doctor/*" element={<DoctorPortal />} />
        <Route path="/pharmacy" element={<Pharmacy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
