const mongoose = require('mongoose');
const env = require('./env');

let cached = global.__briefreadyMongoose;
if (!cached) {
  cached = global.__briefreadyMongoose = { conn: null, promise: null };
}

async function connectDatabase(uri = env.mongodbUri) {
  mongoose.set('strictQuery', true);

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: process.env.VERCEL ? 5000 : 10000,
      })
      .then((m) => m.connection)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = { connectDatabase };
