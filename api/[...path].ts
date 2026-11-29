import type { Request, Response } from 'express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { appPromise } from '../server.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const app = await appPromise;

  await new Promise<void>((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    app(req as Request, res as Response);
  });
}
