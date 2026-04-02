require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');

const app = express();

connectDB();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use('/proceedings', express.static(path.join(__dirname, 'public', 'proceedings')));

app.use('/api/papers', require('./routes/papers'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/reviewers', require('./routes/reviewers'));
app.use('/api/schedule', require('./routes/schedule'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server chal raha hai!' });
});

app.get('/api/stats', async (req, res) => {
  try {
    const Paper = require('./models/Paper');
    const Reviewer = require('./models/Reviewer');
    const stats = {
      total: await Paper.countDocuments(),
      submitted: await Paper.countDocuments({ status: 'submitted' }),
      under_review: await Paper.countDocuments({ status: 'under_review' }),
      accepted: await Paper.countDocuments({ status: 'accepted' }),
      rejected: await Paper.countDocuments({ status: 'rejected' }),
      totalReviewers: await Reviewer.countDocuments({ isActive: true })
    };
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'admin.html'));
});
app.get('/review', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'review.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on: http://localhost:${PORT}`);
  console.log(`📝 Submit: http://localhost:${PORT}`);
  console.log(`👩‍💼 Admin: http://localhost:${PORT}/admin`);
});