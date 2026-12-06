const TARGET_ORIGIN = 'https://ais-pre-4wls5pgf7dixqblndeidvy-539842723135.europe-west2.run.app';

export async function onRequest(context) {
  const { request } = context;
  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(incomingUrl.pathname + incomingUrl.search, TARGET_ORIGIN);

  const forwardHeaders = new Headers(request.headers);
  forwardHeaders.set('X-Forwarded-Host', incomingUrl.host);
  forwardHeaders.set('X-Forwarded-Proto', 'https');
  forwardHeaders.delete('host');

  const init = {
    method: request.method,
    headers: forwardHeaders,
    redirect: 'manual',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = request.body;
  }

  const response = await fetch(upstreamUrl.toString(), init);
  const responseHeaders = new Headers(response.headers);
  responseHeaders.set('X-Vikis-Edge-Proxy', 'Cloudflare-Pages');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
}
