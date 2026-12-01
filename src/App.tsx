
import { Routes, Route, Link } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";
import DashboardPage from "./pages/DashboardPage";
import CreateParkingReportPage from "./pages/CreateParkingReportPage";
import NearbyParkingReportsPage from "./pages/NearbyParkingReportsPage";
import ParkingReportDetailsPage from "./pages/ParkingReportDetailsPage";

function ComingSoon({ title }: { title: string }) {
    return (
        <div style={{
            minHeight: "100vh",
            background: "#101114",
            color: "#e8e9ec",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <h1>{title}</h1>
            <p>This page is coming soon.</p>
            <Link to="/" style={{ color: "#d6a36a" }}>
                Back to home
            </Link>
        </div>
    );
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route path="/login" element={<LoginPage />} />


            <Route
              path="/register"
              element={<RegisterPage />}
            />

            <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/parking-reports/new" element={<CreateParkingReportPage />} />
                <Route path="/parking-reports/nearby" element={<NearbyParkingReportsPage />} />
                <Route
                    path="/parking-reports/:id"
                    element={<ParkingReportDetailsPage />}
                />
            </Route>

            <Route
                path="*"
                element={<ComingSoon title="Page not found" />}
            />
        </Routes>
    );
}

export default App;
