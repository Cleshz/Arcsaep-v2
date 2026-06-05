import PocketBase from 'pocketbase';
import { config } from './config.js';

export type AuthenticatedUser = {
	id: string;
	username?: string;
	isAdmin?: boolean;
};

export function createPocketBase() {
	return new PocketBase(config.pocketBaseUrl);
}

export async function authenticateUser(token: string): Promise<AuthenticatedUser> {
	const pb = createPocketBase();
	pb.authStore.save(token, null);
	await pb.collection('users').authRefresh();

	const model = pb.authStore.model as AuthenticatedUser | null;
	if (!model?.id) {
		throw new Error('Invalid user session.');
	}

	return model;
}

export async function createPrivilegedPocketBase() {
	const pb = createPocketBase();

	if (!config.pocketBaseAdminEmail || !config.pocketBaseAdminPassword) {
		throw new Error('PB_ADMIN_EMAIL and PB_ADMIN_PASSWORD are required for server-side scoring.');
	}

	const authTarget =
		'admins' in pb
			? (pb as unknown as {
					admins: {
						authWithPassword: (email: string, password: string) => Promise<unknown>;
					};
				}).admins
			: null;

	if (authTarget) {
		await authTarget.authWithPassword(config.pocketBaseAdminEmail, config.pocketBaseAdminPassword);
	} else {
		await pb
			.collection('_superusers')
			.authWithPassword(config.pocketBaseAdminEmail, config.pocketBaseAdminPassword);
	}

	return pb;
}
