import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import { getCurrentLocation } from "../services/location";
import type { ParkingReportDto, VoteType } from "../services/types";

function ParkingReportDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [report, setReport] = useState<ParkingReportDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const [isVoting, setIsVoting] = useState(false);
    const [voteError, setVoteError] = useState("");
    const [voteMessage, setVoteMessage] = useState("");

    async function loadReport() {
        return await apiRequest<ParkingReportDto>(
            `/parking-reports/${id}`,
        );
    }

    useEffect(() => {
        if (!id) {
            return;
        }

        let cancelled = false;

        loadReport()
            .then((result) => {
                if (!cancelled) {
                    setReport(result);
                }
            })
            .catch((error: any) => {
                if (!cancelled) {
                    if (error.status === 404) {
                        setError("Parking report not found.");
                    } else {
                        setError("Unable to load parking report.");
                    }
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    async function handleVote(voteType: VoteType) {
        if (!report || !report.voting.votingOpen || isVoting) {
            return;
        }

        setIsVoting(true);
        setVoteError("");
        setVoteMessage("");

        try {
            // Location is mandatory. Nothing is submitted if this fails.
            const location = await getCurrentLocation();

            // Submit the vote only after successfully obtaining coordinates.
            await apiRequest(`/report-votes/${report.reportId}`, {
                method: "POST",
                body: JSON.stringify({
                    voteType: voteType,
                    latitude: location.latitude,
                    longitude: location.longitude,
                }),
            });

            setVoteMessage("Your vote was submitted successfully.");

            // Reload the report to get updated counts and voting status.
            try {
                const updatedReport = await apiRequest<ParkingReportDto>(
                    `/parking-reports/${report.reportId}`,
                );

                setReport(updatedReport);
            } catch {
                setVoteMessage(
                    "Your vote was submitted, but the report could not be refreshed. Please reload the page.",
                );
            }
        } catch (error: any) {
            if (error instanceof Error) {
                // Geolocation errors are thrown as Error objects.
                setVoteError(error.message);
            } else {
                const serverMessage = error.data?.error || error.data?.message;

                if (error.status === 403) {
                    setVoteError(
                        serverMessage || "You are not permitted to vote on this report.",
                    );
                } else if (error.status === 404) {
                    setVoteError("Parking report not found.");
                } else if (error.status === 409) {
                    setVoteError(
                        serverMessage ||
                        "Voting is closed or your vote could not be accepted.",
                    );
                } else if (error.status === 400) {
                    setVoteError(serverMessage || "Invalid voting request.");
                } else if (error.status === 401) {
                    setVoteError("Your session has expired. Please log in again.");
                } else {
                    setVoteError(
                        serverMessage || "Unable to submit your vote. Please try again.",
                    );
                }
            }
        } finally {
            setIsVoting(false);
        }
    }

    function formatValue(value: string) {
        return value
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    }

    function formatDate(value: string) {
        return new Date(value).toLocaleString();
    }

    if (!id) {
        return (
            <div className="report-details-page">
                <p className="report-details-error">Invalid parking report ID.</p>
                <button type="button" onClick={() => navigate(-1)}>
                    ← Back
                </button>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="report-details-page">
                <p>Loading parking report...</p>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="report-details-page">
                <button type="button" onClick={() => navigate(-1)}>
                    ← Back
                </button>

                <p className="report-details-error">
                    {error || "Parking report not found."}
                </p>
            </div>
        );
    }

    return (
        <div className="report-details-page">
            <header className="dashboard-header">
                <h2>Parking Report #{report.reportId}</h2>

                <button type="button" onClick={() => navigate(-1)}>
                    ← Back
                </button>
            </header>

            <main className="report-details-container">
                {/* REPORT OVERVIEW */}
                <section className="report-details-section">
                    <div className="report-details-heading">
                        <span>REPORT OVERVIEW</span>
                        <h1>Parking Violation Details</h1>
                    </div>

                    <div className="report-details-grid">
                        <div className="report-detail-item">
                            <span>Report ID</span>
                            <strong>#{report.reportId}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Reporter ID</span>
                            <strong>{report.reporterId}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Violation Type</span>
                            <strong>{formatValue(report.violationType)}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Report Status</span>
                            <strong>{formatValue(report.status)}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Verification Status</span>
                            <strong>{formatValue(report.verificationStatus)}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Clearance Status</span>
                            <strong>{formatValue(report.clearanceStatus)}</strong>
                        </div>
                    </div>

                    <div className="report-detail-description">
                        <span>Description</span>
                        <p>{report.description || "No description provided."}</p>
                    </div>
                </section>

                {/* VEHICLE INFORMATION */}
                <section className="report-details-section">
                    <div className="report-details-heading">
                        <span>VEHICLE INFORMATION</span>
                        <h2>Reported Vehicle</h2>
                    </div>

                    <div className="report-details-grid">
                        <div className="report-detail-item">
                            <span>Registration Number</span>
                            <strong>{report.vehicle.registrationNumber}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Make</span>
                            <strong>{report.vehicle.make}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Model</span>
                            <strong>{report.vehicle.model}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Colour</span>
                            <strong>{report.vehicle.colour}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Vehicle ID</span>
                            <strong>{report.vehicle.vehicleId}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>First Seen</span>
                            <strong>{formatDate(report.vehicle.firstSeenAt)}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Recorded Offences</span>
                            <strong>{report.vehicle.offenceCount}</strong>
                        </div>
                    </div>
                </section>

                {/* COMMUNITY VOTING */}
                <section className="report-details-section report-voting-section">
                    <div className="report-details-heading">
                        <span>COMMUNITY VERIFICATION</span>
                        <h2>Is This Report Legitimate?</h2>
                        <p className="report-voting-description">
                            Help verify this parking violation by casting your vote. Your
                            current location is required to vote.
                        </p>
                    </div>

                    <div className="report-voting-counts">
                        <div className="report-vote-count report-vote-legit">
                            <span>LEGIT</span>
                            <strong>{report.voting.legitVotes}</strong>
                            <small>Votes</small>
                        </div>

                        <div className="report-vote-count report-vote-bogus">
                            <span>BOGUS</span>
                            <strong>{report.voting.bogusVotes}</strong>
                            <small>Votes</small>
                        </div>
                    </div>

                    <div className="report-voting-total">
                        Total votes: {report.voting.legitVotes + report.voting.bogusVotes}
                    </div>

                    {report.voting.myVote && (
                        <div className="report-my-vote">
                            Your current vote:
                            <strong>{report.voting.myVote}</strong>
                        </div>
                    )}

                    {report.voting.votingOpen ? (
                        <div className="report-voting-actions">
                            <p>
                                {report.voting.myVote
                                    ? "You can change your vote while voting remains open."
                                    : "Cast your vote below."}
                            </p>

                            <div className="report-voting-buttons">
                                <button
                                    type="button"
                                    className={`report-vote-button report-vote-button-legit ${report.voting.myVote === "LEGIT" ? "selected" : ""
                                        }`}
                                    disabled={isVoting}
                                    onClick={() => handleVote("LEGIT")}
                                >
                                    {isVoting
                                        ? "Please wait..."
                                        : report.voting.myVote === "LEGIT"
                                            ? "✓ Voted Legit"
                                            : "Vote Legit"}
                                </button>

                                <button
                                    type="button"
                                    className={`report-vote-button report-vote-button-bogus ${report.voting.myVote === "BOGUS" ? "selected" : ""
                                        }`}
                                    disabled={isVoting}
                                    onClick={() => handleVote("BOGUS")}
                                >
                                    {isVoting
                                        ? "Please wait..."
                                        : report.voting.myVote === "BOGUS"
                                            ? "✓ Voted Bogus"
                                            : "Vote Bogus"}
                                </button>
                            </div>

                            {isVoting && (
                                <p className="report-voting-progress">
                                    Retrieving your location and submitting your vote...
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="report-voting-closed">
                            Voting is currently closed for this report.
                        </div>
                    )}

                    {voteError && (
                        <p className="report-voting-error" role="alert">
                            {voteError}
                        </p>
                    )}

                    {voteMessage && (
                        <p className="report-voting-success" role="status">
                            {voteMessage}
                        </p>
                    )}
                </section>

                {/* LOCATION INFORMATION */}
                <section className="report-details-section">
                    <div className="report-details-heading">
                        <span>LOCATION INFORMATION</span>
                        <h2>Incident Location</h2>
                    </div>

                    <div className="report-details-grid">
                        <div className="report-detail-item">
                            <span>Address</span>
                            <strong>{report.address || "Not provided"}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Incident Latitude</span>
                            <strong>{report.latitude}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Incident Longitude</span>
                            <strong>{report.longitude}</strong>
                        </div>
                    </div>

                    {Number.isFinite(report.latitude) &&
                        Number.isFinite(report.longitude) && (
                            <div className="report-detail-map">
                                <span>Map Location</span>
                                <iframe
                                    title={`Incident location map for report #${report.reportId}`}
                                    src={`https://maps.google.com/maps?q=${encodeURIComponent(`${report.latitude},${report.longitude}`)}&z=16&output=embed`}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    allowFullScreen
                                />
                            </div>
                        )}
                </section>

                {/* DATE AND TIME */}
                <section className="report-details-section">
                    <div className="report-details-heading">
                        <span>DATE AND TIME</span>
                        <h2>Report Timeline</h2>
                    </div>

                    <div className="report-details-grid">
                        <div className="report-detail-item">
                            <span>Incident Reported At</span>
                            <strong>{formatDate(report.reportedAt)}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Submitted At</span>
                            <strong>{formatDate(report.submittedAt)}</strong>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default ParkingReportDetailsPage;
