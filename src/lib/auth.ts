/** Routes reachable without a PocketBase session */
export const PUBLIC_PATHS = ['/', '/login'] as const;

/** Routes that require `users.isAdmin === true` */
export const ADMIN_PATHS = ['/analysis'] as const;

type AuthUser = { isAdmin?: boolean } | null | undefined;

export function isPublicPath(pathname: string): boolean {
	return (PUBLIC_PATHS as readonly string[]).includes(pathname);
}

export function isAdminPath(pathname: string): boolean {
	return ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function isAdminUser(user: AuthUser): boolean {
	return user?.isAdmin === true;
}

/** Where to send the user, or null if the current path is allowed */
export function getAuthRedirect(
	pathname: string,
	isLoggedIn: boolean,
	user?: AuthUser
): string | null {
	if (!isLoggedIn && !isPublicPath(pathname)) {
		return '/login';
	}
	if (isLoggedIn && pathname === '/login') {
		return '/home';
	}
	if (isLoggedIn && isAdminPath(pathname) && !isAdminUser(user)) {
		return '/home';
	}
	return null;
}
