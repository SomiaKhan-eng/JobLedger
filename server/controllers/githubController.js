const db = require('../config/db');

exports.getGithubData = async (req, res) => {
  try {
    const user_id = req.user.id;

    // Get github url from profile
    const userResult = await new Promise((resolve, reject) => {
      db.query('SELECT github FROM users WHERE id = ?', [user_id], (err, results) => {
        if (err) reject(err);
        else resolve(results[0]);
      });
    });

    if (!userResult?.github) {
      return res.status(400).json({ message: 'No GitHub URL in your profile. Add it in Settings first.' });
    }

    // Extract username from URL
    const username = userResult.github.replace(/\/$/, '').split('/').pop();

    console.log('🐙 Fetching GitHub data for:', username);

    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'JobLedger-App'
    };

    // Fetch user profile + repos in parallel
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, { headers }),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`, { headers })
    ]);

    if (!userRes.ok) {
      return res.status(404).json({ message: 'GitHub user not found. Check your GitHub URL in Settings.' });
    }

    const [githubUser, repos] = await Promise.all([
      userRes.json(),
      reposRes.json()
    ]);

    // Calculate language stats
    const languageCount = {};
    repos.forEach(repo => {
      if (repo.language) {
        languageCount[repo.language] = (languageCount[repo.language] || 0) + 1;
      }
    });

    const topLanguages = Object.entries(languageCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([lang, count]) => ({ lang, count }));

    // Get top repos by stars
    const topRepos = repos
      .filter(r => !r.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 6)
      .map(repo => ({
        name: repo.name,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        url: repo.html_url,
        updated_at: repo.updated_at
      }));

    const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);

    res.json({
      username: githubUser.login,
      name: githubUser.name,
      bio: githubUser.bio,
      avatar_url: githubUser.avatar_url,
      followers: githubUser.followers,
      following: githubUser.following,
      public_repos: githubUser.public_repos,
      profile_url: githubUser.html_url,
      total_stars: totalStars,
      top_languages: topLanguages,
      top_repos: topRepos
    });

  } catch (error) {
    console.error('❌ GitHub error:', error.message);
    res.status(500).json({ message: 'Failed to fetch GitHub data', error: error.message });
  }
};
