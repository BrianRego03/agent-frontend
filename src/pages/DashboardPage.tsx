import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect,useState } from "react";
import { apiRequest } from "../services/api";
import type { ParkingReportDto } from "../services/types";
import ParkingReportsSection from "../components/ParkingReportSection";

function DashboardPage() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [reports, setReports] = useState<ParkingReportDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");



    useEffect(() => {

        async function loadReports() {

            try {

                const result = await apiRequest<ParkingReportDto[]>(
                    "/parking-reports/my"
                );

                setReports(result);

            } catch (error) {
              console.error("Parking reports API error:", error);

              if (error && typeof error === "object" && "status" in error) {
                console.error("HTTP Status:", error.status);
                console.error("Response Data:", "data" in error ? error.data : null);
              }

              setError("Unable to load your parking reports.");

            } finally {

                setIsLoading(false);

            }
        }

        loadReports();

    }, []);



    async function handleLogout() {

        try {
            await logout();
        } finally {
            navigate("/login", { replace: true });
        }
    }

    return (
      <div className="dashboard-page">
        <header className="dashboard-header">
          <h2>Dashboard</h2>

          <button onClick={handleLogout}>Logout</button>
        </header>

        <main className="dashboard-content">
          <h1>Welcome, {user?.name}</h1>

          <p>You're successfully logged in.</p>

          <div>
            {user?.role === "ADMIN" && (
              <button onClick={() => navigate("/admin/dashboard")}>
                Admin Dashboard
              </button>
            )}

          </div>

          <div className="dashboard-user-card">
            <h3>Account Information</h3>

            <p>
              <strong>Name:</strong> {user?.name}
            </p>

            <p>
              <strong>Email:</strong> {user?.email}
            </p>

            <p>
              <strong>User ID:</strong> {user?.user_id}
            </p>

            <p>
              <strong>Role:</strong> {user?.role}
            </p>
          </div>
          <div className="dashboard-reports-section">
            <div className="dashboard-section-header">
              <h2>My Parking Reports</h2>
<div>
              <button onClick={() => navigate("/parking-reports/nearby")}>
                Nearby Parking Reports
              </button>

              <button onClick={() => navigate("/parking-reports/new")}>
                Create Parking Report
              </button>
</div>
            </div>

            <ParkingReportsSection
              reports={reports}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </main>
      </div>
    );
}

export default DashboardPage;