import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./assets/login/login";
import Lab from "./lab/lab";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/lab" element={<Lab />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
