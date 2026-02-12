import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import router from './app/routes';
import globalErrorHandler from './app/middlewares/globalErrorhandler';
import notFound from './app/middlewares/notFound';
import limiter from './app/utils/limiter';

const app: Application = express();

// This is application
app.use(express.json());
app.use(
  cors({
    origin: ['http://localhost:3000', 'https://fabricio-client.vercel.app'],
    credentials: true,
  }),
);

app.set('trust proxy', 1);
app.use(limiter);

app.use('/api/v1', router);

const getAController = async (req: Request, res: Response) => {
  res.json({
    status: 'success',
    message: 'Fabricio server is running...',
    time: new Date().toLocaleTimeString(),
    version: '1.0.0',
  });
};

app.get('/', getAController);
app.use(globalErrorHandler);
app.use(notFound);

export default app;
