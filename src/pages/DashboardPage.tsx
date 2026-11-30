import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect,useState } from "react";
import { apiRequest } from "../services/api";
import type { ParkingReportDto } from "../services/types";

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

                setError("Unable to load your parking reports.");

            } finally {

                setIsLoading(false);

            }
        }

        loadReports();

    }, []);

    function formatViolationType(value: string) {
        return value
            .split("_")
            .map(word => word.charAt(0) + word.slice(1).toLowerCase())
            .join(" ");
    }


    function formatDate(date: string) {
        return new Date(date).toLocaleString();
    }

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
          </div>
          <section className="dashboard-reports-section">
            <div className="dashboard-section-header">
              <h2>My Parking Reports</h2>

              <button onClick={() => navigate("/parking-reports/new")}>
                Create Parking Report
              </button>
            </div>

            {isLoading && <p>Loading your parking reports...</p>}

            {error && <p>{error}</p>}

            {!isLoading && !error && reports.length === 0 && (
              <p>You haven't submitted any parking reports yet.</p>
            )}

            {!isLoading && !error && reports.length > 0 && (
              <div className="parking-reports-grid">
                {reports.map((report) => (
                  <div className="parking-report-card" key={report.reportId}>
                    <div className="parking-report-card-header">
                      <h3>Report #{report.reportId}</h3>

                      <span className="report-status">
                        {report.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="parking-report-vehicle">
                      <h4>Vehicle</h4>

                      <p>
                        <strong>Registration:</strong>{" "}
                        {report.vehicle.registrationNumber}
                      </p>

                      <p>
                        <strong>Make:</strong> {report.vehicle.make}
                      </p>

                      <p>
                        <strong>Model:</strong> {report.vehicle.model}
                      </p>

                      <p>
                        <strong>Colour:</strong> {report.vehicle.colour}
                      </p>
                    </div>

                    <div className="parking-report-details">
                      <h4>Violation Details</h4>

                      <p>
                        <strong>Violation:</strong>{" "}
                        {formatViolationType(report.violationType)}
                      </p>

                      <p>
                        <strong>Description:</strong>{" "}
                        {report.description || "No description provided"}
                      </p>

                      <p>
                        <strong>Location:</strong>{" "}
                        {report.address || "No address provided"}
                      </p>
                    </div>

                    <div className="parking-report-statuses">
                      <p>
                        <strong>Verification:</strong>{" "}
                        {report.verificationStatus.replaceAll("_", " ")}
                      </p>

                      <p>
                        <strong>Clearance:</strong>{" "}
                        {report.clearanceStatus.replaceAll("_", " ")}
                      </p>
                    </div>

                    <div className="parking-report-dates">
                      <p>
                        <strong>Incident Date:</strong>{" "}
                        {formatDate(report.reportedAt)}
                      </p>

                      <p>
                        <strong>Submitted:</strong>{" "}
                        {formatDate(report.submittedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    );
}

export default DashboardPage;