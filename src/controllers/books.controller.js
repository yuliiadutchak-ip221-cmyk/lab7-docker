import { pool } from '../db.js';

const handleError = (res, error) => {
  console.error('DB error:', error);
  return res.status(500).json({ message: 'Database error' });
};

export const getAll = async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM books ORDER BY id ASC'
    );
    if (res.req.headers.accept?.includes('text/html')) {
      const list = rows
        .map(
          (b) =>
            `<li><strong>${b.title}</strong> — ${b.author}${
              b.year ? ` (${b.year})` : ''
            }</li>`
        )
        .join('');
      return res.send(
        `<html><body style="font-family:Arial,sans-serif;padding:32px;max-width:720px;margin:auto;line-height:1.6;background:#f7f7f8;color:#1f1f1f">
          <h1 style="margin-top:0">Books</h1>
          <p>Список із бази даних Supabase.</p>
          <ul>${list || '<li>Немає записів</li>'}</ul>
          <p><a href="/">← На головну</a></p>
        </body></html>`
      );
    }
    return res.json(rows);
  } catch (error) {
    return handleError(res, error);
  }
};

export const getOne = async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(
      'SELECT * FROM books WHERE id = $1',
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Not found' });
    }
    if (res.req.headers.accept?.includes('text/html')) {
      const b = rows[0];
      return res.send(
        `<html><body style="font-family:Arial,sans-serif;padding:32px;max-width:640px;margin:auto;line-height:1.6;background:#f7f7f8;color:#1f1f1f">
          <h1 style="margin-top:0">${b.title}</h1>
          <p><strong>Автор:</strong> ${b.author}</p>
          ${
            b.year
              ? `<p><strong>Рік:</strong> ${b.year}</p>`
              : '<p><em>Рік не вказано</em></p>'
          }
          <p><a href="/api/books">← До списку</a></p>
        </body></html>`
      );
    }
    return res.json(rows[0]);
  } catch (error) {
    return handleError(res, error);
  }
};

export const create = async (req, res) => {
  const { title, author, year } = req.body ?? {};

  if (!title || !author) {
    return res
      .status(400)
      .json({ message: 'Fields "title" and "author" are required' });
  }

  try {
    const { rows } = await pool.query(
      'INSERT INTO books(title, author, year) VALUES ($1,$2,$3) RETURNING *',
      [title, author, year ?? null]
    );
    return res.status(201).json(rows[0]);
  } catch (error) {
    return handleError(res, error);
  }
};

export const update = async (req, res) => {
  const { id } = req.params;
  const { title, author, year } = req.body ?? {};

  if (!title || !author) {
    return res
      .status(400)
      .json({ message: 'Fields "title" and "author" are required' });
  }

  try {
    const { rows, rowCount } = await pool.query(
      'UPDATE books SET title=$1, author=$2, year=$3 WHERE id=$4 RETURNING *',
      [title, author, year ?? null, id]
    );
    if (!rowCount) {
      return res.status(404).json({ message: 'Not found' });
    }
    return res.json(rows[0]);
  } catch (error) {
    return handleError(res, error);
  }
};

export const remove = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM books WHERE id=$1', [id]);
    if (!result.rowCount) {
      return res.status(404).json({ message: 'Not found' });
    }
    return res.status(204).end();
  } catch (error) {
    return handleError(res, error);
  }
};
