import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { appConfig } from './config';
import { errorHandler, notFoundHandler } from './middleware';
import { createRoutes } from './routes';
import { createSuccessResponse } from './utils/response';

export const createExpressApp = (): Express => {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (_request, response) => {
    response.status(200).json(
      createSuccessResponse('Videon API is running', {
        environment: appConfig.environment,
        service: 'videon-server',
      })
    );
  });

  app.get(`${appConfig.apiPrefix}/health`, (_request, response) => {
    response.status(200).json({ status: 'ok', message: 'Healthy' });
  });

  app.use(appConfig.apiPrefix, createRoutes());
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
