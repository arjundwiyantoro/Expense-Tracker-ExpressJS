const pool = require('../config/db');

exports.getAll = async (req, res, next) => {
  try {
    const {
      start_date,
      end_date,
      category,
      page = '1',
      limit = '20',
    } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];
    let idx = 1;

    if (start_date) {
      conditions.push(`expense_date >= $${idx++}`);
      params.push(start_date);
    }
    if (end_date) {
      conditions.push(`expense_date <= $${idx++}`);
      params.push(end_date);
    }
    if (category) {
      conditions.push(`category = $${idx++}`);
      params.push(category);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const countResult = await pool.query(`SELECT COUNT(*) FROM expenses ${whereClause}`, params);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await pool.query(
      `SELECT * FROM expenses ${whereClause} ORDER BY expense_date DESC, created_at DESC LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, limitNum, offset]
    );

    res.json({
      success: true,
      data: result.rows,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM expenses WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { amount, category, note, expense_date } = req.body;

    const result = await pool.query(
      `INSERT INTO expenses (amount, category, note, expense_date)
       VALUES ($1, $2, $3, COALESCE($4, CURRENT_DATE))
       RETURNING *`,
      [amount, category, note, expense_date || null]
    );

    res.status(201).json({ success: true, data: result.rows[0], message: 'Expense created' });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, category, note, expense_date } = req.body;

    const existing = await pool.query('SELECT * FROM expenses WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    const current = existing.rows[0];
    const newAmount = amount !== undefined ? amount : current.amount;
    const newCategory = category !== undefined ? category : current.category;
    const newNote = note !== undefined ? note : current.note;
    const newDate = expense_date !== undefined ? expense_date : current.expense_date;

    const result = await pool.query(
      `UPDATE expenses
       SET amount = $1, category = $2, note = $3, expense_date = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [newAmount, newCategory, newNote, newDate, id]
    );

    res.json({ success: true, data: result.rows[0], message: 'Expense updated' });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM expenses WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const { month } = req.query;

    // Default to current month if not provided
    const targetMonth = month || new Date().toISOString().slice(0, 7);

    // Total amount for the month
    const totalResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) AS total_amount
       FROM expenses
       WHERE to_char(expense_date, 'YYYY-MM') = $1`,
      [targetMonth]
    );
    const totalAmount = parseFloat(totalResult.rows[0].total_amount);

    // Group by category - used for pie chart on Flutter dashboard
    const byCategoryResult = await pool.query(
      `SELECT category, SUM(amount) AS total, COUNT(*) AS count
       FROM expenses
       WHERE to_char(expense_date, 'YYYY-MM') = $1
       GROUP BY category
       ORDER BY total DESC`,
      [targetMonth]
    );

    // Daily totals - used for line/bar chart on Flutter dashboard
    const dailyResult = await pool.query(
      `SELECT expense_date, SUM(amount) AS total
       FROM expenses
       WHERE to_char(expense_date, 'YYYY-MM') = $1
       GROUP BY expense_date
       ORDER BY expense_date`,
      [targetMonth]
    );

    res.json({
      success: true,
      data: {
        month: targetMonth,
        total_amount: totalAmount,
        by_category: byCategoryResult.rows.map((r) => ({
          category: r.category,
          total: parseFloat(r.total),
          count: parseInt(r.count, 10),
        })),
        daily_totals: dailyResult.rows.map((r) => ({
          date: r.expense_date,
          total: parseFloat(r.total),
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};
