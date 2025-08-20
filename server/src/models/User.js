import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'BaseCommander', 'LogisticsOfficer'], required: true }
});

export default mongoose.model('User', userSchema);

