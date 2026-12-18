import { defineMiddleware } from 'astro:middleware';
import { wrapPageTitle } from './lib/kw/pure';

/**
 * Every page leaves the build with its title's words already wrapped for the headline rise (M3),
 * so the title rises from the first paint and no script can arrive late and take it away.
 */
export const onRequest = defineMiddleware(async (_context, next) => {
    const response = await next();
    if (!response.headers.get('content-type')?.includes('text/html')) return response;
    return new Response(wrapPageTitle(await response.text()), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
    });
});
