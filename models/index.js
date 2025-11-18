import mongoose from 'mongoose';

const dbURI = process.env.MONGO_URI;
console.log('dbURI', dbURI)

mongoose.connect(dbURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  
});

const db = mongoose.connection;

db.on('connected', () => {
  console.log('Connected to the database');
});

db.on('error', (err) => {
  console.log('error', 'Mongoose connection error::', err);
});

db.on('disconnected', () => {
  console.log('error', 'Mongoose disconnected');
});

process.on('SIGINT', () => {
  db.close(() => {
    console.log('Mongoose connection closed due to application termination');
    process.exit(0);
  });
});

export default db;

