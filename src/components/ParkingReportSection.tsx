
import type { ParkingReportDto } from "../services/types";
import { useNavigate } from "react-router-dom";

interface ParkingReportsSectionProps {
    reports: ParkingReportDto[];
    isLoading: boolean;
    error: string;
}

function ParkingReportsSection({
    reports,
    isLoading,
    error
}: ParkingReportsSectionProps) {

    const navigate = useNavigate();

    function formatViolationType(value: string) {
        return value
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char => char.toUpperCase());
    }

    return (
        <section className="dashboard-reports-section">

            {isLoading && <p>Loading your parking reports...</p>}

            {error && <p>{error}</p>}

            {!isLoading && !error && reports.length === 0 && (
                <p>You haven't submitted any parking reports yet.</p>
            )}

            {!isLoading && !error && reports.length > 0 && (
                <div className="parking-reports-grid">

                    {reports.map(report => (
                        <article
                            className="parking-report-card"
                            key={report.reportId}
                        >

                            <div className="parking-report-card-header">
                                <h3>Report #{report.reportId}</h3>

                                <span className="report-status">
                                    {formatViolationType(report.status)}
                                </span>
                            </div>

                            <div className="parking-report-registration">
                                <span>Vehicle Registration</span>
                                <strong>{report.vehicle.registrationNumber}</strong>
                            </div>

                            <h4>
                                {formatViolationType(report.violationType)}
                            </h4>

                            <p>
                                {report.description || "No description provided."}
                            </p>

                            <p className="parking-report-address">
                                <strong>Address:</strong>{" "}
                                {report.address || "Address unavailable"}
                            </p>

                            <div className="parking-report-statuses">
                                <span>
                                    Verification:{" "}
                                    <strong>
                                        {formatViolationType(report.verificationStatus)}
                                    </strong>
                                </span>

                                <span>
                                    Clearance:{" "}
                                    <strong>
                                        {formatViolationType(report.clearanceStatus)}
                                    </strong>
                                </span>
                            </div>

                            <div className="nearby-report-voting">

                                <div className="nearby-report-voting-header">
                                    <strong>Community Voting</strong>

                                    <span className={
                                        report.voting.votingOpen
                                            ? "voting-open"
                                            : "voting-closed"
                                    }>
                                        {report.voting.votingOpen ? "OPEN" : "CLOSED"}
                                    </span>
                                </div>

                                <div className="nearby-report-voting-counts">

                                    <div className={`nearby-vote-legit ${report.voting.myVote === "LEGIT"
                                            ? "my-vote-selected"
                                            : ""
                                        }`}>
                                        <span>LEGIT</span>
                                        <strong>{report.voting.legitVotes}</strong>
                                    </div>

                                    <div className={`nearby-vote-bogus ${report.voting.myVote === "BOGUS"
                                            ? "my-vote-selected"
                                            : ""
                                        }`}>
                                        <span>BOGUS</span>
                                        <strong>{report.voting.bogusVotes}</strong>
                                    </div>

                                </div>

                            </div>

                            <button
                                type="button"
                                onClick={() => navigate(`/parking-reports/${report.reportId}`)}
                            >
                                View Details →
                            </button>

                        </article>
                    ))}

                </div>
            )}

        </section>
    );
}

export default ParkingReportsSection;
