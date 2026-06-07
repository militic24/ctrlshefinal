import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Dashboards from "./pages/Dashboards";
import ClientesRiesgo from "./pages/ClientesRiesgo";

function App() {
  const isLogged = localStorage.getItem("arca_login") === "true";

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/home" element={isLogged ? <Home /> : <Navigate to="/" />} />
      <Route
        path="/dashboards"
        element={isLogged ? <Dashboards /> : <Navigate to="/" />}
      />
      <Route
        path="/clientes-riesgo"
        element={isLogged ? <ClientesRiesgo /> : <Navigate to="/" />}
      />
    </Routes>
  );
}

export default App;