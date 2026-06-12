const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
};
