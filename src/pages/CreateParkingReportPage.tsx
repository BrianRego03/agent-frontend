
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

interface OpenParkingReportDto {
    reportId: number;
    violationType: string;
    description: string;
    address: string;
    reportedAt: string;
}

interface VehicleLookupDto {
    vehicleId: number;
    registrationNumber: string;
    make: string;
    model: string;
    colour: string;
    offenceCount: number;
    openReports: OpenParkingReportDto[];
}

interface ParkingReportFields {
    latitude: number;
    longitude: number;
    reporterLatitude: number | null;
    reporterLongitude: number | null;
    address: string;
    violationType: string;
    description: string;
    reportedAt: string;
}

type LookupStatus = "idle" | "loading" | "found" | "not-found" | "error";

function CreateParkingReportPage() {

    const navigate = useNavigate();

    const [registrationNumber, setRegistrationNumber] = useState("");
    const [vehicleId, setVehicleId] = useState<number | null>(null);
    const [vehicle, setVehicle] = useState<VehicleLookupDto | null>(null);
    const [lookupStatus, setLookupStatus] = useState<LookupStatus>("idle");

    const [make, setMake] = useState("");
    const [model, setModel] = useState("");
    const [colour, setColour] = useState("");
    const [occurredAt, setOccurredAt] = useState("");

    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [reporterLatitude, setReporterLatitude] = useState("");
    const [reporterLongitude, setReporterLongitude] = useState("");
    const [address, setAddress] = useState("");
    const [violationType, setViolationType] = useState("");
    const [description, setDescription] = useState("");
    const [reportedAt, setReportedAt] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    async function handleVehicleLookup() {

        const registration = registrationNumber.trim();

        if (!registration) {
            setVehicleId(null);
            setVehicle(null);
            setLookupStatus("idle");
            return;
        }

        setVehicleId(null);
        setVehicle(null);
        setLookupStatus("loading");

        try {

            const result = await apiRequest<VehicleLookupDto>(
                `/vehicles/registration/${encodeURIComponent(registration)}`
            );

            setVehicle(result);
            setVehicleId(result.vehicleId);
            setLookupStatus("found");

        } catch (error: any) {

            if (error.status === 404) {
                setVehicleId(null);
                setVehicle(null);
                setLookupStatus("not-found");
            } else {
                setLookupStatus("error");
            }
        }
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();
        setSubmitError("");

        if (lookupStatus !== "found" && lookupStatus !== "not-found") {
            setSubmitError("Please complete the vehicle registration lookup first.");
            return;
        }

        const reportFields: ParkingReportFields = {
            latitude: Number(latitude),
            longitude: Number(longitude),
            reporterLatitude: reporterLatitude ? Number(reporterLatitude) : null,
            reporterLongitude: reporterLongitude ? Number(reporterLongitude) : null,
            address: address,
            violationType: violationType,
            description: description,
            reportedAt: new Date(reportedAt).toISOString()
        };

        setIsSubmitting(true);

        try {

            if (vehicleId !== null) {

                const request = {
                    vehicleId: vehicleId,
                    ...reportFields
                };

                await apiRequest("/parking-reports/existing-vehicle", {
                    method: "POST",
                    body: JSON.stringify(request)
                });

            } else {

                const request = {
                    vehicle: {
                        registrationNumber: registrationNumber.trim(),
                        make: make,
                        model: model,
                        colour: colour,
                        occurredAt: new Date(occurredAt).toISOString()
                    },
                    ...reportFields
                };

                await apiRequest("/parking-reports/new-vehicle", {
                    method: "POST",
                    body: JSON.stringify(request)
                });
            }

            alert("Parking report submitted successfully!");
            navigate("/dashboard");

        } catch (error: any) {

            setSubmitError(
                error.data?.message || "Unable to submit parking report."
            );

        } finally {

            setIsSubmitting(false);

        }
    }

    return (
        <div className="create-report-page">
            <header className="dashboard-header">
                <h2>Parking Reports</h2>

                <button type="button" onClick={() => navigate("/dashboard")}>
                    ← Back to Dashboard
                </button>
            </header>

            <main className="create-report-container">
                <div className="create-report-heading">
                    <span>NEW VIOLATION REPORT</span>
                    <h1>Create Parking Report</h1>
                    <p>
                        Look up a vehicle by registration number and record the
                        parking incident details.
                    </p>
                </div>

                <form className="create-report-form" onSubmit={handleSubmit}>

                    {/* Vehicle registration */}

                    <section className="report-form-section">
                        <div className="report-section-title">
                            <span>01 · VEHICLE LOOKUP</span>
                            <h3>Vehicle Details</h3>
                        </div>

                        <div className="form-group">
                            <label htmlFor="registrationNumber">
                                Vehicle Registration Number
                            </label>

                            <div className="vehicle-lookup-row">
                                <input
                                    id="registrationNumber"
                                    type="text"
                                    value={registrationNumber}
                                    onChange={(e) => {
                                        setRegistrationNumber(e.target.value);
                                        setVehicleId(null);
                                        setVehicle(null);
                                        setLookupStatus("idle");
                                    }}
                                    onBlur={handleVehicleLookup}
                                    placeholder="e.g. ABC-1234"
                                    required
                                />

                                <button
                                    type="button"
                                    className="lookup-button"
                                    onClick={handleVehicleLookup}
                                    disabled={!registrationNumber.trim() || lookupStatus === "loading"}
                                >
                                    {lookupStatus === "loading" ? "Checking..." : "Check Vehicle"}
                                </button>
                            </div>
                        </div>

                        {lookupStatus === "loading" && (
                            <p className="lookup-status">Checking vehicle...</p>
                        )}

                        {lookupStatus === "error" && (
                            <div className="auth-error">
                                Unable to check vehicle. Please try again.
                            </div>
                        )}

                        {/* Existing vehicle */}

                        {lookupStatus === "found" && vehicle && (
                            <div className="vehicle-lookup-result">
                                <div className="vehicle-lookup-header">
                                    <h4>Vehicle Found</h4>
                                    <span className="offence-badge">
                                        Offences: {vehicle.offenceCount}
                                    </span>
                                </div>

                                <div className="vehicle-meta-grid">
                                    <div className="vehicle-meta-item">
                                        <span>Registration</span>
                                        <strong>{vehicle.registrationNumber}</strong>
                                    </div>
                                    <div className="vehicle-meta-item">
                                        <span>Make</span>
                                        <strong>{vehicle.make}</strong>
                                    </div>
                                    <div className="vehicle-meta-item">
                                        <span>Model</span>
                                        <strong>{vehicle.model}</strong>
                                    </div>
                                    <div className="vehicle-meta-item">
                                        <span>Colour</span>
                                        <strong>{vehicle.colour}</strong>
                                    </div>
                                </div>

                                <h5 className="open-reports-heading">
                                    Currently Open Reports
                                </h5>

                                {vehicle.openReports.length === 0 ? (
                                    <p className="open-reports-empty">
                                        No open reports for this vehicle.
                                    </p>
                                ) : (
                                    <div className="open-reports-list">
                                        {vehicle.openReports.map((report) => (
                                            <div
                                                className="open-report-item"
                                                key={report.reportId}
                                            >
                                                <p>
                                                    <strong>Report #{report.reportId}</strong>{" "}
                                                    · {report.violationType.replaceAll("_", " ")}
                                                </p>
                                                <p>
                                                    <strong>Description:</strong>{" "}
                                                    {report.description || "No description provided"}
                                                </p>
                                                <p>
                                                    <strong>Address:</strong>{" "}
                                                    {report.address || "No address provided"}
                                                </p>
                                                <p>
                                                    <strong>Reported At:</strong>{" "}
                                                    {new Date(report.reportedAt).toLocaleString()}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* New vehicle */}

                        {lookupStatus === "not-found" && (
                            <div className="new-vehicle-fields">
                                <div className="new-vehicle-banner">
                                    <h4>Vehicle Not Found — Enter Vehicle Details</h4>
                                </div>

                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="make">Make</label>
                                        <input
                                            id="make"
                                            type="text"
                                            placeholder="e.g. Toyota"
                                            value={make}
                                            onChange={(e) => setMake(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="model">Model</label>
                                        <input
                                            id="model"
                                            type="text"
                                            placeholder="e.g. Corolla"
                                            value={model}
                                            onChange={(e) => setModel(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="colour">Colour</label>
                                        <input
                                            id="colour"
                                            type="text"
                                            placeholder="e.g. Silver"
                                            value={colour}
                                            onChange={(e) => setColour(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="occurredAt">Occurred At</label>
                                        <input
                                            id="occurredAt"
                                            type="datetime-local"
                                            value={occurredAt}
                                            onChange={(e) => setOccurredAt(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Parking report details */}

                    <section className="report-form-section">
                        <div className="report-section-title">
                            <span>02 · INCIDENT DETAILS</span>
                            <h3>Parking Incident Details</h3>
                        </div>

                        <div className="form-group">
                            <label htmlFor="violationType">Violation Type</label>

                            <select
                                id="violationType"
                                value={violationType}
                                onChange={(e) => setViolationType(e.target.value)}
                                required
                            >
                                <option value="">Select violation type</option>
                                <option value="PARKING_ON_FOOTPATH">Parking on Footpath</option>
                                <option value="NO_PARKING_ZONE">No Parking Zone</option>
                                <option value="BLOCKING_ENTRANCE">Blocking Entrance</option>
                                <option value="BLOCKING_DRIVEWAY">Blocking Driveway</option>
                                <option value="BLOCKING_ROAD">Blocking Road</option>
                                <option value="WRONG_SIDE_PARKING">Wrong Side Parking</option>
                                <option value="DOUBLE_PARKING">Double Parking</option>
                                <option value="DISABLED_PARKING_VIOLATION">Disabled Parking Violation</option>
                                <option value="FIRE_LANE_VIOLATION">Fire Lane Violation</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                placeholder="Describe the parking violation..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="address">Address</label>
                            <input
                                id="address"
                                type="text"
                                placeholder="Street address or landmark"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="latitude">Incident Latitude</label>
                                <input
                                    id="latitude"
                                    type="number"
                                    step="any"
                                    placeholder="e.g. 51.5074"
                                    value={latitude}
                                    onChange={(e) => setLatitude(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="longitude">Incident Longitude</label>
                                <input
                                    id="longitude"
                                    type="number"
                                    step="any"
                                    placeholder="e.g. -0.1278"
                                    value={longitude}
                                    onChange={(e) => setLongitude(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="reporterLatitude">Reporter Latitude</label>
                                <input
                                    id="reporterLatitude"
                                    type="number"
                                    step="any"
                                    placeholder="Optional"
                                    value={reporterLatitude}
                                    onChange={(e) => setReporterLatitude(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="reporterLongitude">Reporter Longitude</label>
                                <input
                                    id="reporterLongitude"
                                    type="number"
                                    step="any"
                                    placeholder="Optional"
                                    value={reporterLongitude}
                                    onChange={(e) => setReporterLongitude(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="reportedAt">Reported At</label>
                            <input
                                id="reportedAt"
                                type="datetime-local"
                                value={reportedAt}
                                onChange={(e) => setReportedAt(e.target.value)}
                                required
                            />
                        </div>
                    </section>

                    {submitError && (
                        <div className="auth-error">{submitError}</div>
                    )}

                    <div className="report-form-actions">
                        <button
                            type="submit"
                            className="report-submit-button"
                            disabled={
                                isSubmitting ||
                                lookupStatus === "idle" ||
                                lookupStatus === "loading" ||
                                lookupStatus === "error"
                            }
                        >
                            {isSubmitting ? "Submitting..." : "Submit Parking Report →"}
                        </button>

                        <button
                            type="button"
                            className="report-cancel-button"
                            onClick={() => navigate("/dashboard")}
                        >
                            Cancel
                        </button>
                    </div>

                </form>
            </main>
        </div>
    );
}

export default CreateParkingReportPage;
