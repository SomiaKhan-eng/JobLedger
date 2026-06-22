const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (results.length > 0) {
        return res.status(400).json({ message: 'Email already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        (err, result) => {
          if (err) return res.status(500).json({ message: 'Server error' });
          res.status(201).json({ message: 'User registered successfully' });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (results.length === 0) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProfile = async (req, res) => {
  const user_id = req.user.id;

  db.query(
    'SELECT id, name, email, linkedin, github, cv_url, created_at FROM users WHERE id = ?',
    [user_id],
    async (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' });

      const user = results[0];

      if (user.cv_url) {
        try {
          const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
          const { GetObjectCommand } = require('@aws-sdk/client-s3');
          const { s3Client } = require('../config/aws');

          const key = user.cv_url.split('.amazonaws.com/')[1];
          const signedUrl = await getSignedUrl(
            s3Client,
            new GetObjectCommand({
              Bucket: process.env.S3_BUCKET_NAME,
              Key: key
            }),
            { expiresIn: 3600 }
          );
          user.cv_url = signedUrl;
        } catch (e) {
          console.error('Signed URL error:', e.message);
        }
      }

      res.json(user);
    }
  );
};
exports.updateProfile = (req, res) => {
  const user_id = req.user.id;
  const { name, linkedin, github } = req.body;

  db.query(
    'UPDATE users SET name = ?, linkedin = ?, github = ? WHERE id = ?',
    [name, linkedin, github, user_id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.json({ message: 'Profile updated successfully' });
    }
  );
};

exports.updateCV = async (req, res) => {
  try {
    const user_id = req.user.id;
    const file = req.file;

    const fileName = `profiles/${user_id}/cv_${Date.now()}_${file.originalname}`;

    const { PutObjectCommand } = require('@aws-sdk/client-s3');
    const { s3Client } = require('../config/aws');

    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype
    }));

    const cv_url = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    db.query(
      'UPDATE users SET cv_url = ? WHERE id = ?',
      [cv_url, user_id],
      (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json({ message: 'CV uploaded successfully', cv_url });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
};