const { s3Client, bedrockClient } = require('../config/aws');
const { PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const db = require('../config/db');
const multer = require('multer');
const { PdfReader } = require('pdfreader');

const storage = multer.memoryStorage();
const upload = multer({ storage });

exports.uploadCV = async (req, res) => {
  try {
    const file = req.file;
    const user_id = req.user.id;
    const job_id = req.params.job_id;

    const fileName = `cvs/${user_id}/${Date.now()}_${file.originalname}`;

    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype
    }));

    const cv_url = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    db.query(
      'UPDATE jobs SET cv_url = ? WHERE id = ? AND user_id = ?',
      [cv_url, job_id, user_id],
      (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json({ message: 'CV uploaded successfully', cv_url });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
};

exports.analyzeCV = async (req, res) => {
  try {
    const { job_description } = req.body;
    const user_id = req.user.id;
    const job_id = req.params.job_id;

    console.log('🔍 Bedrock analyze called for job:', job_id);

    // 1. Get CV url and GitHub from user profile
    const userResult = await new Promise((resolve, reject) => {
      db.query('SELECT cv_url, github FROM users WHERE id = ?', [user_id], (err, results) => {
        if (err) reject(err);
        else resolve(results[0]);
      });
    });

    if (!userResult?.cv_url) {
      return res.status(400).json({ message: 'No CV uploaded in your profile. Please upload your CV in Settings first.' });
    }

    console.log('📄 Fetching CV from S3...');

    // 2. Download PDF from S3
    const s3Key = userResult.cv_url.split('.amazonaws.com/')[1];
    const s3Response = await s3Client.send(new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: s3Key
    }));

    // 3. Convert stream to buffer
    const chunks = [];
    for await (const chunk of s3Response.Body) {
      chunks.push(chunk);
    }
    const pdfBuffer = Buffer.concat(chunks);

    // 4. Extract text from PDF
    const cv_text = await new Promise((resolve, reject) => {
      const rows = {};
      new PdfReader().parseBuffer(pdfBuffer, (err, item) => {
        if (err) reject(err);
        else if (!item) {
          const text = Object.keys(rows)
            .sort((a, b) => a - b)
            .map(y => rows[y].join(' '))
            .join('\n');
          resolve(text);
        } else if (item.text) {
          (rows[item.y] = rows[item.y] || []).push(item.text);
        }
      });
    });

    console.log('✅ CV text extracted, length:', cv_text.length);

    // 5. Fetch GitHub data if available
    let githubSummary = '';
    if (userResult.github) {
      try {
        const username = userResult.github.replace(/\/$/, '').split('/').pop();
        const headers = { 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'JobLedger-App' };

        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`, { headers }),
          fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=50`, { headers })
        ]);

        if (userRes.ok) {
          const [ghUser, repos] = await Promise.all([userRes.json(), reposRes.json()]);

          const languages = {};
          repos.forEach(r => { if (r.language) languages[r.language] = (languages[r.language] || 0) + 1; });
          const topLangs = Object.entries(languages).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l]) => l);
          const topRepos = repos.filter(r => !r.fork).sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 5);

          githubSummary = `
GitHub Profile (@${ghUser.login}):
- Public Repos: ${ghUser.public_repos}
- Followers: ${ghUser.followers}
- Bio: ${ghUser.bio || 'N/A'}
- Top Languages: ${topLangs.join(', ')}
- Notable Repos: ${topRepos.map(r => `${r.name} (${r.language || 'N/A'}, ⭐${r.stargazers_count})`).join(', ')}
`;
          console.log('✅ GitHub data fetched for analysis');
        }
      } catch (ghErr) {
        console.error('GitHub fetch warning (non-fatal):', ghErr.message);
      }
    }

    const prompt = `You are a professional career advisor. Analyze this candidate's CV${githubSummary ? ' and GitHub profile' : ''} against the job description.

CV:
${cv_text}
${githubSummary ? `\n${githubSummary}` : ''}
Job Description:
${job_description}

Provide a JSON response with exactly these fields:
{
  "match_percentage": number between 0-100,
  "missing_skills": ["skill1", "skill2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "interview_questions": ["question1", "question2", "question3"]
}
Return only JSON, no extra text.`;

    const command = new InvokeModelCommand({
      modelId: process.env.BEDROCK_MODEL_ID,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    console.log('📡 Sending to Bedrock...');
    const response = await bedrockClient.send(command);
    console.log('✅ Bedrock response received');

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const outputText = responseBody.content[0].text;
    const clean = outputText.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    db.query(
      'INSERT INTO ai_analysis (job_id, user_id, match_percentage, missing_skills, suggestions) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE match_percentage=?, missing_skills=?, suggestions=?',
      [
        job_id, user_id,
        result.match_percentage,
        JSON.stringify(result.missing_skills),
        JSON.stringify(result.suggestions),
        result.match_percentage,
        JSON.stringify(result.missing_skills),
        JSON.stringify(result.suggestions)
      ],
      (err) => {
        if (err) {
          console.error('❌ DB error:', err);
          return res.status(500).json({ message: 'Server error' });
        }
        res.json(result);
      }
    );
  } catch (error) {
    console.error('❌ Bedrock error name:', error.name);
    console.error('❌ Bedrock error message:', error.message);
    res.status(500).json({ message: 'Analysis failed', error: error.message });
  }
};

exports.uploadMiddleware = upload.single('cv');
