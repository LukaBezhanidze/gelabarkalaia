require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const authRouter = require('./routers/authRouter');
const serviceRouter = require('./routers/serviceRouter');
const bookingRouter = require('./routers/bookingRouter');

const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'CasaClean API is running' });
});

app.use('/api/auth', authRouter);
app.use('/api/services', serviceRouter);
app.use('/api/bookings', bookingRouter);

const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) {
      res.status(404).json({ message: 'Frontend not built. Run npm run build in client/ or use GitHub Pages.' });
    }
  });
});

const startServer = async () => {
  await connectDB();

  app.listen(port, () => {
    console.log(`CasaClean API running on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
