import { httpClient } from "../../../shared/axios-client";
import type { AuthUser, LoginCredentials } from "../entities/auth.entity";

export const authRepository = {
    async login(credentials: LoginCredentials): Promise<AuthUser> {
        const response = await httpClient.post<AuthUser>('/auth/login', credentials);
        return response.data;
    },

    async getProfile(): Promise<AuthUser> {
        const response = await httpClient.get<AuthUser>('/auth/profile');
        return response.data;
    },

    async register(data: any) {
        const response = await httpClient.post('/auth/register', data);
        return response.data;
    },

    async logout(): Promise<void> {
        await httpClient.post('/auth/logout');
    }
}