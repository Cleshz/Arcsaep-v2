/** Routes reachable without a PocketBase session */
export const PUBLIC_PATHS = ['/', '/login'] as const;

export function isPublicPath(pathname: string): boolean {
	return (PUBLIC_PATHS as readonly string[]).includes(pathname);
}

/** Where to send the user, or null if the current path is allowed */
export function getAuthRedirect(pathname: string, isLoggedIn: boolean): string | null {
	if (!isLoggedIn && !isPublicPath(pathname)) {
		return '/login';
	}
	if (isLoggedIn && pathname === '/login') {
		return '/home';
	}
	return null;
}
