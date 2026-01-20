import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));


const ACCESS_TOKEN_SECRET = 'access-secret';
const REFRESH_TOKEN_SECRET = 'refresh-secret';

app.get('/setup-tokens', (req, res) => {
  const accessToken = jwt.sign({ user: 'demo' }, ACCESS_TOKEN_SECRET, { expiresIn: '15s' }); // Short expire for testing
  const refreshToken = jwt.sign({ user: 'demo' }, REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

  // Set cookies
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: false, // dev
    sameSite: 'strict',
    maxAge: 15 * 1000 // 15s
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: false, // dev
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.json({ message: 'Tokens set', accessToken, refreshToken });
});

app.post('/refresh', (req, res) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
      res.status(401).json({ message: 'No refresh token' });
      return; 
  }

  try {
    jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    
    // Issue new access token
    const newAccessToken = jwt.sign({ user: 'demo' }, ACCESS_TOKEN_SECRET, { expiresIn: '15s' });
    
    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 15 * 1000
    });

    res.json({ message: 'Refreshed', accessToken: newAccessToken });
  } catch (err) {
    res.status(403).json({ message: 'Invalid refresh token' });
  }
});

app.get('/demo', (req, res) => {
  const { accessToken } = req.cookies;
  console.log("demo route access token", accessToken);
  console.log("demo route refresh token", req.cookies.refreshToken);

  if (!accessToken) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
  }

  try {
    jwt.verify(accessToken, ACCESS_TOKEN_SECRET);
    res.json({ message: "demo route success", access: true });
  } catch (e) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

app.listen(5000, () => console.log('Server on 5000'));
