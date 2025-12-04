import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import booksRouter from './routes/books.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

const healthHandler = (_req, res) =>
  res.json({ status: 'ok', time: Date.now() });

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.get('/metrics', (_req, res) =>
  res.type('text/plain').send('app_up 1')
);

app.use('/api/books', booksRouter);

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

export default app;
