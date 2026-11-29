
export interface UserDto {
    user_id: number;
    name: string;
    email: string;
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
    accessToken: string;
}
