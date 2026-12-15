const { MongoClient } = require('mongodb');

const state = { db: null };

module.exports.connect = function (done) {
  const url = 'mongodb://127.0.0.1:27017';
  const dbname = 'elearning';

  MongoClient.connect(url)
    .then((client) => {
      state.db = client.db(dbname);
      console.log('Connected to elearning database');
      done(null);
    })
    .catch((err) => {
      console.error('MongoDB connection failed:', err);
      done(err);
    });
};

module.exports.get = function () {
  return state.db;
};