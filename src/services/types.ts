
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
