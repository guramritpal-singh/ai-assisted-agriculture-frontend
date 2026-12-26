export type Role = 'farmer' | 'expert' | 'admin';

/** Who is signed in. */
export type Account = { id: number; name: string; username: string; role: Role; language: string };

/** Pages anyone can open without signing in. */
export const isPublicPath = (path: string) => path.startsWith('/login') || path === '/delete-account';

/** The signed-in person's own account, as the "My account" section of the profile shows it. */
export type MyAccountDetails = {
  name: string; username: string; phone: string | null; role: Role; villageName: string | null; district: string | null;
  createdAt: string; lastLoginAt: string | null;
  holds: { fields: number; crops: number; records: number; questions: number; chats: number };
};

/** Where each role starts after signing in. */
export const HOME: Record<Role, string> = { farmer: '/today', expert: '/knowledge', admin: '/admin' };
