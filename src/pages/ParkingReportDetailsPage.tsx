import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import type { ParkingReportDto } from "../services/types";

function ParkingReportDetailsPage() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [report, setReport] = useState<ParkingReportDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        async function loadReport() {

            if (!id) {
                setError("Invalid parking report ID.");
                setIsLoading(false);
                return;
            }

            try {

                const result = await apiRequest<ParkingReportDto>(
                    `/parking-reports/${id}`
                );

                setReport(result);

            } catch (error: any) {

                if (error.status === 404) {
                    setError("Parking report not found.");
                } else {
                    setError("Unable to load parking report.");
                }

            } finally {

                setIsLoading(false);

            }
        }

        loadReport();

    }, [id]);

    function formatValue(value: string) {
        return value
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char => char.toUpperCase());
    }

    function formatDate(value: string) {
        return new Date(value).toLocaleString();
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
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                >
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

                <button
                    type="button"
                    onClick={() => navigate(-1)}
                >
                    ← Back
                </button>
            </header>

            <main className="report-details-container">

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

                    </div>
                </section>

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

                        {/* <div className="report-detail-item">
                            <span>Reporter Latitude</span>
                            <strong>{report.reporterLatitude ?? "Not available"}</strong>
                        </div>

                        <div className="report-detail-item">
                            <span>Reporter Longitude</span>
                            <strong>{report.reporterLongitude ?? "Not available"}</strong>
                        </div> */}

                    </div>

                    {Number.isFinite(report.latitude) && Number.isFinite(report.longitude) && (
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