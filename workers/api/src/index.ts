/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 * 
 * Test POST request using the following command from PowerShell (change the data): 
 * Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8787/images -Headers @{"Content-Type"="application/json"} -Body '{ "id": 4, "url": "https://example.com/some_image.png", "author": "Lia Michelle" }'
 * And for now, it will not save anything. It will remain in memory until the worked is restarted.
 * 
 * fake update # 3
 */

import { AutoRouter, IRequest, error } from 'itty-router';
import getImages from './handlers/get_images';
import getSingleImage from './handlers/get_single_image';
import createImage from './handlers/create_image';
import { Env } from './env';

// 0. Define the Authentication Middleware
const authMiddleware = async (request: IRequest, env: Env) => {
	// Send a clone of the user's request directly to the private Auth Worker
	const authResponse = await env.AUTH_SERVICE.fetch(request.clone());

	// If the Auth worker rejects it, bounce the user immediately 
	if (!authResponse.ok) {
		// You can use itty-router's built-in error helper for clean JSON responses
		return error(401, "Unauthorized: Invalid API Key");
	}
	// If we return nothing, itty-router automatically moves on to the actual handler!
};

// 1. Initialize the modern AutoRouter
const router = AutoRouter<IRequest, [Env]>();

// 2. Define your routes
// By putting `.all('*', authMiddleware)` first, we protect EVERY route below it
router.all('*', authMiddleware)
	  .get('/images', getImages)
      .get('/images/:id', getSingleImage)
      .post('/images', createImage);

// 3. Export the fetch pipeline cleanly using standard ESM syntax
export default {
    fetch: router.fetch
} satisfies ExportedHandler<Env>;

// OLD Version of itty-router Router method not supported anymore
/*
import getImages from './handlers/get_images';
import { Router } from 'itty-router'

//Create the router
const router = Router()

//Route traffic rules
router.get('/images', getImages);

//404 handler for routing anything else
router.all('*', () => new Response('Not Found', { status: 404 }));

export interface Env {
	// MY_KV_NAMSPACE: KVNamespace;
}

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const response = await router.handle(request);
		return response;
	},
} satisfies ExportedHandler<Env>;
*/

//export default {
//	async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
//		switch (event.cron) {
//			case "*/15 * * * *":
//				console.log("This will run every 15 minutes");
//				break;
//			case "*/30 * * * *":
//				console.log("This will run every 30 minutes");
//				break;
//		}
//	}
//} satisfies ExportedHandler<Env>;