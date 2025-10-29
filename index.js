const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

const SECRET_KEY = 'mysecretkey'; // Use a strong key in actual projects

// Dummy user
const user = {
  id: 1,
  username: 'testuser',
  password: 'password123'
};

// Login route - issues JWT
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === user.username && password === user.password) {
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    return res.status(200).json({ token });
  }
  res.status(401).json({ message: 'Invalid credentials' });
});

// JWT verification middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token missing' });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, SECRET_KEY, (err, userData) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = userData;
    next();
  });
}

// Protected route
app.get('/protected', authenticateToken, (req, res) => {
  res.status(200).json({
    message: "You have accessed a protected route!",
    user: {
      id: req.user.id,
      username: req.user.username,
      iat: req.user.iat, // issued at timestamp
      exp: req.user.exp // expiry timestamp
    }
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
