const db = require('../config/db');

exports.addJob = (req, res) => {
  const { company, role, status, deadline, job_description, notes } = req.body;
  const user_id = req.user.id;

  db.query(
    'INSERT INTO jobs (user_id, company, role, status, deadline, job_description, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [user_id, company, role, status || 'applied', deadline, job_description, notes],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.status(201).json({ message: 'Job added successfully', jobId: result.insertId });
    }
  );
};

exports.getJobs = (req, res) => {
  const user_id = req.user.id;

  db.query(
    'SELECT * FROM jobs WHERE user_id = ? ORDER BY created_at DESC',
    [user_id],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.json(results);
    }
  );
};

exports.updateJob = (req, res) => {
  const { company, role, status, deadline, job_description, notes } = req.body;
  const { id } = req.params;
  const user_id = req.user.id;

  db.query(
    'UPDATE jobs SET company=?, role=?, status=?, deadline=?, job_description=?, notes=? WHERE id=? AND user_id=?',
    [company, role, status, deadline, job_description, notes, id, user_id],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.json({ message: 'Job updated successfully' });
    }
  );
};

exports.deleteJob = (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  db.query(
    'DELETE FROM jobs WHERE id=? AND user_id=?',
    [id, user_id],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.json({ message: 'Job deleted successfully' });
    }
  );
};