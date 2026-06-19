import http from 'http';
import {Server} from 'socket.io';

import app from './app.js';
import {env, validateEnv} from './config/env.js';
import {connectDB} from './config/db.js';

import {configureSocket} from './sockets/socket.js';

const server = http.createServer(app);
const io =
    new Server(server, {cors: {origin: env.clientUrl, credentials: true}});

configureSocket(io);
app.set('io', io);

Promise.resolve()
    .then(() => validateEnv())
    .then(() => connectDB())
    .then(() => {
      server.listen(env.port, () => {
        console.log(`API running on port ${env.port}`);
        if (env.localStoreEnabled) {
          console.log('Local file store is enabled. MongoDB Atlas is not being used.');
        }
      });
    })
    .catch((error) => {
      console.error('Failed to start server', error);
      process.exit(1);
    });

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(
        `Port ${env.port} is already in use. Stop the existing backend process or set PORT to another value in backend/.env.`);
    process.exit(1);
  }

  console.error('Server error', error);
  process.exit(1);
});
