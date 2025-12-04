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
