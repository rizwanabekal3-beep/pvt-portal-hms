
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./assets/login/login";
import DoctorPortal from "./assets/doctor/DoctorPortal";
import Pharmacy from "./pharm";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/doctor/*" element={<DoctorPortal />} />
        <Route path="/pharmacy" element={<Pharmacy />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
