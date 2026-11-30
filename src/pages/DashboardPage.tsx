import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DashboardPage() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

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

                <button onClick={handleLogout}>
                    Logout
                </button>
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
                <button onClick={() => navigate("/parking-reports/new")}>
                    Create Parking Report
                </button>

            </main>

        </div>
    );
}

export default DashboardPage;