export type Role = 'farmer' | 'expert' | 'admin';

/** Who is signed in. */
export type Account = { id: number; name: string; username: string; role: Role; language: string };

/** Where each role starts after signing in. */
export const HOME: Record<Role, string> = { farmer: '/today', expert: '/knowledge', admin: '/admin/users' };
