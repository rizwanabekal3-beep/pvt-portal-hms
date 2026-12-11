
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./assets/login/login";
import DoctorPortal from "./assets/doctor/DoctorPortal";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/doctor/*" element={<DoctorPortal />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
