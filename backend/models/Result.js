const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
  userId: { type: String, required: true },
  score: { type: Number, required: true },
  percentage: { type: Number, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], required: true },
  weakAreas: { type: [String], default: [] },
  detailedFeedback: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    isCorrect: Boolean,
    score: Number,
    feedback: String
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', resultSchema);
