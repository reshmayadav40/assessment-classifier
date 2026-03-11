const Test = require('../models/Test');
const Question = require('../models/Question');
const Result = require('../models/Result');
const geminiService = require('../services/geminiService');

exports.createTest = async (req, res) => {
  try {
    const { userId, topics } = req.body;
    
    if (!userId || !topics || topics.length === 0) {
      return res.status(400).json({ message: 'Missing userId or topics' });
    }

    const generatedQuestions = await geminiService.generateQuestions(topics);
    
    const savedQuestions = await Question.insertMany(generatedQuestions);
    const questionIds = savedQuestions.map(q => q._id);

    const newTest = new Test({
      userId,
      topics,
      questions: questionIds
    });

    await newTest.save();

    res.status(201).json({ 
      testId: newTest._id,
      message: 'Test generated successfully' 
    });
  } catch (error) {
    console.error('Error in createTest:', error);
    res.status(500).json({ message: error.message || 'Server error generating test' });
  }
};

exports.getTestQuestions = async (req, res) => {
  try {
    const { testId } = req.params;
    const test = await Test.findById(testId).populate('questions');
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Hide correct answers when sending questions to frontend
    const questions = test.questions.map(q => {
      const { correctAnswer, ...rest } = q.toObject();
      return rest;
    });

    res.status(200).json(questions);
  } catch (error) {
    console.error('Error in getTestQuestions:', error);
    res.status(500).json({ message: 'Server error fetching questions' });
  }
};

exports.submitTestAnswers = async (req, res) => {
  try {
    const { testId } = req.params;
    const { userId, answers } = req.body; // answers: [{ questionId, answer }]

    const test = await Test.findById(testId).populate('questions');
    if (!test) return res.status(404).json({ message: 'Test not found' });

    let totalScore = 0;
    const feedbackList = [];
    const weakAreasSet = new Set();
    const totalQuestions = test.questions.length;

    for (const q of test.questions) {
      const userAnswerObj = answers.find(a => a.questionId.toString() === q._id.toString());
      const userAnswer = userAnswerObj ? userAnswerObj.answer : "";

      let evaluation;
      if (q.type === 'mcq') {
        const isCorrect = userAnswer === q.correctAnswer;
        evaluation = {
          isCorrect,
          score: isCorrect ? 1 : 0,
          feedback: isCorrect ? "Correct!" : `Incorrect. Expected: ${q.correctAnswer}`
        };
      } else {
        // Debugging or descriptive
        evaluation = await geminiService.evaluateDescriptiveAnswer(q.question, userAnswer, q.correctAnswer);
      }

      if (!evaluation.isCorrect) {
        weakAreasSet.add(q.topic);
      }

      totalScore += evaluation.score;
      feedbackList.push({
        questionId: q._id,
        isCorrect: evaluation.isCorrect,
        score: evaluation.score,
        feedback: evaluation.feedback
      });
    }

    const percentage = (totalScore / totalQuestions) * 100;
    let classification = "Beginner";
    if (percentage >= 86) classification = "Expert";
    else if (percentage >= 66) classification = "Advanced";
    else if (percentage >= 41) classification = "Intermediate";

    const result = new Result({
      testId,
      userId,
      score: totalScore,
      percentage,
      level: classification,
      weakAreas: Array.from(weakAreasSet),
      detailedFeedback: feedbackList
    });

    await result.save();
    
    test.status = 'completed';
    await test.save();

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in submitTestAnswers:', error);
    res.status(500).json({ message: 'Server error submitting answers' });
  }
};
