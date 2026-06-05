import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config.js';
import { registerSubmitRoute } from './routes/submit.js';

const app = Fastify({
	logger: true
});

app.setErrorHandler((error, _request, reply) => {
	app.log.error(error);
	return reply.code(500).send({
		ok: false,
		message: error.message || 'Server error.'
	});
});

await app.register(cors, {
	origin: config.clientOrigin,
	credentials: true
});

app.get('/health', async () => ({ ok: true }));

await registerSubmitRoute(app);

await app.listen({
	port: config.port,
	host: '0.0.0.0'
});
