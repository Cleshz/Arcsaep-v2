/** Toggle app areas that are not ready for production yet */
export const FEATURES = {
	store: false,
	events: false
} as const;

export function isRouteEnabled(pathname: string): boolean {
	if (pathname === '/store' || pathname.startsWith('/store/')) return FEATURES.store;
	if (pathname === '/events' || pathname.startsWith('/events/')) return FEATURES.events;
	return true;
}
