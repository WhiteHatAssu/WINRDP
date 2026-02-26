const app = require('./app');
const env = require('./config/env');
const { startReserveWorker } = require('./services/queue/reserveQueue');
const { startPayoutWorker } = require('./services/queue/payoutQueue');

app.listen(env.port, () => {
  startReserveWorker();
  startPayoutWorker();
  console.log(`Server running on :${env.port}`);
});
