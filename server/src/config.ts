export type ServerConfig = {
	port: number;
	clientOrigin: string;
	pocketBaseUrl: string;
	pocketBaseAdminEmail?: string;
	pocketBaseAdminPassword?: string;
	judge0Url: string;
	judge0RapidApiHost?: string;
	judge0RapidApiKey?: string;
};

function optionalEnv(name: string): string | undefined {
	const value = process.env[name]?.trim();
	return value ? value : undefined;
}

export const config: ServerConfig = {
	port: Number(process.env.SERVER_PORT ?? 8787),
	clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
	pocketBaseUrl: process.env.PB_URL ?? 'https://clash.qd.je/',
	pocketBaseAdminEmail: optionalEnv('PB_ADMIN_EMAIL'),
	pocketBaseAdminPassword: optionalEnv('PB_ADMIN_PASSWORD'),
	judge0Url: process.env.JUDGE0_URL ?? 'https://judge0-ce.p.rapidapi.com',
	judge0RapidApiHost: optionalEnv('JUDGE0_RAPIDAPI_HOST'),
	judge0RapidApiKey: optionalEnv('JUDGE0_RAPIDAPI_KEY')
};
