import { Router } from 'express';
import { createApiKeyRouter } from './api-key.route';
import { createPlaylistRouter } from './playlist.route';

export const createRoutes = (): Router => {
  const router = Router();

  router.use('/api-keys', createApiKeyRouter());
  router.use('/playlists', createPlaylistRouter());

  return router;
};

export * from './api-key.route';
export * from './playlist.route';
