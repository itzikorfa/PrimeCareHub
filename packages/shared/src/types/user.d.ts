export type UserRole = 'user' | 'admin';
export interface User {
    id: string;
    email: string;
    role: UserRole;
    timezone: string;
    language: string;
    emailNotifications: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface UpdateProfileDto {
    timezone?: string;
    language?: string;
    emailNotifications?: boolean;
}
//# sourceMappingURL=user.d.ts.map