
import { useState } from "react";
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

type LookupStatus = "idle" | "loading" | "found" | "not-found" | "error";

function CreateParkingReportPage() {

    const [registrationNumber, setRegistrationNumber] = useState("");
    const [vehicleId, setVehicleId] = useState<number | null>(null);
    const [vehicle, setVehicle] = useState<VehicleLookupDto | null>(null);
    const [lookupStatus, setLookupStatus] = useState<LookupStatus>("idle");

    const [make, setMake] = useState("");
    const [model, setModel] = useState("");
    const [colour, setColour] = useState("");
    const [occurredAt, setOccurredAt] = useState("");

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

    return (
        <div className="create-report-page">

            <h1>Create Parking Report</h1>

            <form>

                <div>
                    <label>Vehicle Registration Number</label>

                    <input
                        type="text"
                        value={registrationNumber}
                        onChange={(e) => setRegistrationNumber(e.target.value)}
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

                {lookupStatus === "not-found" && (
                    <div className="new-vehicle-fields">

                        <h3>Vehicle Not Found - Enter Vehicle Details</h3>

                        <div>
                            <label>Make</label>
                            <input
                                type="text"
                                value={make}
                                onChange={(e) => setMake(e.target.value)}
                            />
                        </div>

                        <div>
                            <label>Model</label>
                            <input
                                type="text"
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                            />
                        </div>

                        <div>
                            <label>Colour</label>
                            <input
                                type="text"
                                value={colour}
                                onChange={(e) => setColour(e.target.value)}
                            />
                        </div>

                        <div>
                            <label>Occurred At</label>
                            <input
                                type="datetime-local"
                                value={occurredAt}
                                onChange={(e) => setOccurredAt(e.target.value)}
                            />
                        </div>

                    </div>
                )}

                {/* Report fields and submit button will go here */}

            </form>

        </div>
    );
}

export default CreateParkingReportPage;
