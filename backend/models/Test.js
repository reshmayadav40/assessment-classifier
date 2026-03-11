const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  topics: { type: [String], required: true },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Test', testSchema);
