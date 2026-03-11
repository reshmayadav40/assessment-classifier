const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");

dotenv.config({ override: true });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-flash-latest" });
};

const model = getModel();

const generateQuestions = async (topics) => {
  const prompt = `
    Generate a technical skill test based on the following topics: ${topics.join(", ")}.
    The test must consist of a total of 15 to 20 questions with a focus on core practical knowledge.
    
    Difficulty Distribution:
    - 7 to 9 Beginner level questions (Fundamentals, basic syntax, common use cases)
    - 6 to 8 Intermediate level questions (Logic, practical implementation, standard library usage)
    - 2 to 3 Advanced level questions (Performance, architecture, or complex problem solving - keep these practical, not obscure)
    
    Question Type Distribution:
    - Approximately 80% MCQs (clear options, one definite answer)
    - Approximately 20% simple debugging or descriptive questions (practical code fixes)
    
    Return the output ONLY as a JSON array of objects with the following format:
    [
      {
        "question": "The question text",
        "options": ["Option A", "Option B", "Option C", "Option D"], // null for debug/descriptive type
        "correctAnswer": "The correct option or expected debugging fix",
        "topic": "The specific topic from the list",
        "level": "Beginner | Intermediate | Advanced",
        "type": "mcq | debug"
      }
    ]
    
    Important: Ensure questions are clear, practical, and match the difficulty labels. Beginner questions should be accessible to anyone starting out.
  `;

  try {
    console.log(`Generating test for topics: ${topics.join(", ")}...`);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("Raw Gemini Response received.");
    
    // Clean up potential markdown formatting from AI response
    let jsonString = text.replace(/```json|```/g, "").trim();
    
    // If the response contains extra text before or after the JSON array
    const jsonStart = jsonString.indexOf('[');
    const jsonEnd = jsonString.lastIndexOf(']');
    if (jsonStart !== -1 && jsonEnd !== -1) {
      jsonString = jsonString.substring(jsonStart, jsonEnd + 1);
    }

    const parsedData = JSON.parse(jsonString);
    console.log(`Successfully generated ${parsedData.length} questions.`);
    return parsedData;
  } catch (error) {
    console.error("Error generating questions with Gemini:");
    console.error(error.message);
    if (error.response) {
      console.error(JSON.stringify(error.response.data, null, 2));
    }
    throw new Error(`AI Generation Failed: ${error.message}`);
  }
};

const evaluateDescriptiveAnswer = async (question, userAnswer, correctAnswer) => {
  const prompt = `
    Evaluate the following student's answer for a debugging or descriptive question.
    Question: ${question}
    Expected Answer/Reference: ${correctAnswer}
    Student's Answer: ${userAnswer}
    
    Provide evaluation in ONLY the following JSON format:
    {
      "isCorrect": boolean,
      "score": number (0 to 1),
      "feedback": "Concise feedback explanation"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonString = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error evaluating answer with Gemini:", error);
    return { isCorrect: false, score: 0, feedback: "Error during evaluation." };
  }
};

module.exports = {
  generateQuestions,
  evaluateDescriptiveAnswer
};
