import type { Request, Response } from 'express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { appPromise } from '../server.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const requestUrl = new URL(req.url || '/', 'http://localhost');
  const rewrittenPath = requestUrl.searchParams.get('__apiPath');

  if (rewrittenPath !== null) {
    const pathSegments = rewrittenPath.replace(/^\/+/, '').split('/');
    if (pathSegments.length === 0 || pathSegments.some((segment) => !segment || segment === '.' || segment === '..')) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'المسار غير صالح.' }));
      return;
    }

    requestUrl.searchParams.delete('__apiPath');
    const query = requestUrl.searchParams.toString();
    req.url = `/api/${pathSegments.map(encodeURIComponent).join('/')}${query ? `?${query}` : ''}`;
  }

  const app = await appPromise;

  await new Promise<void>((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    app(req as Request, res as Response);
  });
}
