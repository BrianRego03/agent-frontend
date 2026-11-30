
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

            <h1>Create Parking Report</h1>

            <form onSubmit={handleSubmit}>

                {/* Vehicle registration */}

                <div>
                    <label>Vehicle Registration Number</label>

                    <input
                        type="text"
                        value={registrationNumber}
                        onChange={(e) => {
                            setRegistrationNumber(e.target.value);
                            setVehicleId(null);
                            setVehicle(null);
                            setLookupStatus("idle");
                        }}
                        onBlur={handleVehicleLookup}
                        placeholder="Enter registration number"
                        required
                    />
                </div>

                {lookupStatus === "loading" && (
                    <p>Checking vehicle...</p>
                )}

                {lookupStatus === "error" && (
                    <p>Unable to check vehicle. Please try again.</p>
                )}

                {/* Existing vehicle */}

                {lookupStatus === "found" && vehicle && (
                    <div className="vehicle-lookup-result">

                        <h3>Vehicle Found</h3>

                        <p>Registration: {vehicle.registrationNumber}</p>
                        <p>Make: {vehicle.make}</p>
                        <p>Model: {vehicle.model}</p>
                        <p>Colour: {vehicle.colour}</p>
                        <p>Offence Count: {vehicle.offenceCount}</p>

                        <h4>Currently Open Reports</h4>

                        {vehicle.openReports.length === 0 ? (
                            <p>No open reports for this vehicle.</p>
                        ) : (
                            vehicle.openReports.map((report) => (
                                <div key={report.reportId}>
                                    <p>Report ID: {report.reportId}</p>
                                    <p>Violation: {report.violationType}</p>
                                    <p>Description: {report.description}</p>
                                    <p>Address: {report.address}</p>
                                    <p>Reported At: {report.reportedAt}</p>
                                </div>
                            ))
                        )}

                    </div>
                )}

                {/* New vehicle */}

                {lookupStatus === "not-found" && (
                    <div className="new-vehicle-fields">

                        <h3>Vehicle Not Found - Enter Vehicle Details</h3>

                        <div>
                            <label>Make</label>
                            <input
                                type="text"
                                value={make}
                                onChange={(e) => setMake(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label>Model</label>
                            <input
                                type="text"
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label>Colour</label>
                            <input
                                type="text"
                                value={colour}
                                onChange={(e) => setColour(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label>Occurred At</label>
                            <input
                                type="datetime-local"
                                value={occurredAt}
                                onChange={(e) => setOccurredAt(e.target.value)}
                                required
                            />
                        </div>

                    </div>
                )}

                {/* Parking report details */}

                <h3>Parking Incident Details</h3>

                <div>
                    <label>Violation Type</label>

                    <select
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

                <div>
                    <label>Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div>
                    <label>Address</label>
                    <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                    />
                </div>

                <div>
                    <label>Incident Latitude</label>
                    <input
                        type="number"
                        step="any"
                        value={latitude}
                        onChange={(e) => setLatitude(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Incident Longitude</label>
                    <input
                        type="number"
                        step="any"
                        value={longitude}
                        onChange={(e) => setLongitude(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Reporter Latitude</label>
                    <input
                        type="number"
                        step="any"
                        value={reporterLatitude}
                        onChange={(e) => setReporterLatitude(e.target.value)}
                    />
                </div>

                <div>
                    <label>Reporter Longitude</label>
                    <input
                        type="number"
                        step="any"
                        value={reporterLongitude}
                        onChange={(e) => setReporterLongitude(e.target.value)}
                    />
                </div>

                <div>
                    <label>Reported At</label>
                    <input
                        type="datetime-local"
                        value={reportedAt}
                        onChange={(e) => setReportedAt(e.target.value)}
                        required
                    />
                </div>

                {submitError && (
                    <p>{submitError}</p>
                )}

                <button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        lookupStatus === "idle" ||
                        lookupStatus === "loading" ||
                        lookupStatus === "error"
                    }
                >
                    {isSubmitting ? "Submitting..." : "Submit Parking Report"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                >
                    Cancel
                </button>

            </form>

        </div>
    );
}

export default CreateParkingReportPage;
