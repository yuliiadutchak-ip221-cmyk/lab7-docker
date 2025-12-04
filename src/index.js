import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import booksRouter from './routes/books.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

const healthHandler = (_req, res) =>
  res.json({ status: 'ok', time: Date.now() });

app.get('/', (_req, res) =>
  res.send(
    `<html><body style="font-family:Arial,sans-serif;padding:32px;max-width:640px;margin:auto;line-height:1.6;background:#f7f7f8;color:#1f1f1f">
      <h1 style="margin-top:0">Books API</h1>
      <p>Бекенд працює. Перевірте ресурси:</p>
      <ul>
        <li><a href="/health">/health</a> — статус</li>
        <li><a href="/metrics">/metrics</a> — базові метрики</li>
        <li><a href="/api/books">/api/books</a> — список книг (GET)</li>
        <li><a href="/api/books/1">/api/books/1</a> — приклад окремої книги</li>
      </ul>
    </body></html>`
  )
);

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
