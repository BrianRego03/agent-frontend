
export interface UserDto {
    user_id: number;
    name: string;
    email: string;
    role: string;
}

export interface RegisterUserRequest {
    name: string;
    email: string;
    password: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
}

export interface VehicleDto {
    vehicleId: number;
    registrationNumber: string;
    make: string;
    model: string;
    colour: string;
    firstSeenAt: string;
    offenceCount: number;
}

export type VoteType = "LEGIT" | "BOGUS";

export interface VotingSummaryDto {
    legitVotes: number;
    bogusVotes: number;
    myVote: VoteType | null;
    votingOpen: boolean;
}

export interface ParkingReportDto {
    reportId: number;
    reporterId: number;
    vehicle: VehicleDto;
    latitude: number;
    longitude: number;
    reporterLatitude: number | null;
    reporterLongitude: number | null;
    address: string;
    violationType: string;
    description: string;
    reportedAt: string;
    submittedAt: string;
    status: string;
    verificationStatus: string;
    clearanceStatus: string;
    voting: VotingSummaryDto;
}

export interface NearbyParkingReportDto {
    reportId: number;
    vehicle: VehicleDto;
    latitude: number;
    longitude: number;
    address: string | null;
    violationType: string;
    description: string | null;
    distanceMeters: number;
    voting: VotingSummaryDto;
}

export interface Coordinates {
    latitude: number;
    longitude: number;
}