import { useState, type FormEvent } from "react";
import { apiRequest } from "../services/api";
import { getCurrentLocation } from "../services/location";
import type { NearbyParkingReportDto } from "../services/types";
import { useNavigate } from "react-router-dom";

function NearbyParkingReportsPage() {

    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");

    const [reports, setReports] = useState<NearbyParkingReportDto[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [error, setError] = useState("");

    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [locationError, setLocationError] = useState("");

    const navigate = useNavigate();

    async function handleSearch(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            !latitude ||
            !longitude ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            setError("Please enter valid latitude and longitude values.");
            return;
        }

        setIsLoading(true);
        setError("");
        setHasSearched(false);

        try {

            const params = new URLSearchParams({
                latitude: String(lat),
                longitude: String(lng),
                radiusMeters: "5000",
                limit: "20"
            });

            const result = await apiRequest<NearbyParkingReportDto[]>(
                `/parking-reports/nearby?${params.toString()}`
            );

            setReports(result);
            setHasSearched(true);

        } catch (error) {

            setError("Unable to load nearby parking reports.");

        } finally {

            setIsLoading(false);

        }
    }


    async function handleGetLocation() {

        setIsGettingLocation(true);
        setLocationError("");

        try {

            const coordinates = await getCurrentLocation();

            setLatitude(String(coordinates.latitude));
            setLongitude(String(coordinates.longitude));

        } catch (error) {

            if (error instanceof Error) {
                setLocationError(error.message);
            } else {
                setLocationError("Unable to retrieve your location.");
            }

        } finally {

            setIsGettingLocation(false);

        }
    }



    function formatViolationType(value: string) {
        return value
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char => char.toUpperCase());
    }

    function formatDistance(distance: number) {

        if (distance < 1000) {
            return `${Math.round(distance)} m`;
        }

        return `${(distance / 1000).toFixed(2)} km`;
    }

    return (
        <div className="nearby-reports-page">

            <header className="nearby-reports-header">
                <h1>Nearby Parking Reports</h1>
                <p>Find reported parking violations around a location.</p>
            </header>

            <form
                className="nearby-reports-search"
                onSubmit={handleSearch}
            >

                <div>
                    <label htmlFor="latitude">Latitude</label>
                    <input
                        id="latitude"
                        type="number"
                        step="any"
                        value={latitude}
                        onChange={e => setLatitude(e.target.value)}
                        placeholder="Enter latitude"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="longitude">Longitude</label>
                    <input
                        id="longitude"
                        type="number"
                        step="any"
                        value={longitude}
                        onChange={e => setLongitude(e.target.value)}
                        placeholder="Enter longitude"
                        required
                    />
                </div>
                <button
                    type="button"
                    onClick={handleGetLocation}
                    disabled={isGettingLocation}
                >
                    {isGettingLocation ? "Getting Location..." : "Use My Current Location"}
                </button>

                {locationError && (
                    <p className="nearby-reports-error">{locationError}</p>
                )}

                <p>Search radius: 5 km · Maximum results: 20</p>

                <button type="submit" disabled={isLoading}>
                    {isLoading ? "Searching..." : "Find Nearby Reports"}
                </button>

            </form>

            {error && (
                <p className="nearby-reports-error">{error}</p>
            )}

            {hasSearched && (
                <section className="nearby-reports-results">

                    <h2>Nearby Reports ({reports.length})</h2>

                    {reports.length === 0 ? (
                        <p>No parking reports found within 5 km.</p>
                    ) : (
                        <div className="nearby-reports-grid">

                            {reports.map(report => (
                                <article
                                    className="nearby-report-card"
                                    key={report.reportId}
                                >

                                    <div className="nearby-report-card-header">
                                        <h3>Report #{report.reportId}</h3>

                                        <span>
                                            {formatDistance(report.distanceMeters)}
                                        </span>
                                    </div>

                                    <h4>
                                        {formatViolationType(report.violationType)}
                                    </h4>

                                    <p>
                                        {report.description || "No description provided."}
                                    </p>

                                    <p>
                                        <strong>Address:</strong>{" "}
                                        {report.address || "Address unavailable"}
                                    </p>

                                    <p>
                                        <strong>Location:</strong>{" "}
                                        {report.latitude}, {report.longitude}
                                    </p>

                                    <div className="nearby-report-voting">

                                        <div className="nearby-report-voting-header">
                                            <strong>Community Voting</strong>

                                            <span className={report.voting.votingOpen ? "voting-open" : "voting-closed"}>
                                                {report.voting.votingOpen ? "OPEN" : "CLOSED"}
                                            </span>
                                        </div>

                                        <div className="nearby-report-voting-counts">

                                            <div className="nearby-vote-legit">
                                                <span>LEGIT</span>
                                                <strong>{report.voting.legitVotes}</strong>
                                            </div>

                                            <div className="nearby-vote-bogus">
                                                <span>BOGUS</span>
                                                <strong>{report.voting.bogusVotes}</strong>
                                            </div>

                                        </div>

                                        {report.voting.myVote ? (
                                            <div className={`nearby-report-my-vote ${report.voting.myVote === "LEGIT"
                                                ? "my-vote-legit"
                                                : "my-vote-bogus"
                                                }`}>
                                                <span>Your vote</span>
                                                <strong>{report.voting.myVote}</strong>
                                            </div>
                                        ) : (
                                            <p className="nearby-report-no-vote">
                                                You haven't voted on this report.
                                            </p>
                                        )}

                                    </div>

                                    <button
                                        type="button"
                                        className="nearby-report-details-button"
                                        onClick={() => navigate(`/parking-reports/${report.reportId}`)}
                                    >
                                        View Details <span>→</span>
                                    </button>

                                </article>
                            ))}

                        </div>
                    )}

                </section>
            )}

        </div>
    );
}

export default NearbyParkingReportsPage;