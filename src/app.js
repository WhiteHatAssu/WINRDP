const express = require('express');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const webhookRoutes = require('./routes/webhookRoutes');
const payoutRoutes = require('./routes/payoutRoutes');
const adminRoutes = require('./routes/adminRoutes');
const landingRoutes = require('./routes/landingRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use('/webhooks', express.raw({ type: 'application/json' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/admin', adminRoutes);
app.use('/', landingRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));
app.use(errorHandler);

module.exports = app;
