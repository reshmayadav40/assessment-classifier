import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_URL,
});

export const createTest = async (userId, topics) => {
  const response = await api.post('/tests', { userId, topics });
  return response.data;
};

export const getQuestions = async (testId) => {
  const response = await api.get(`/tests/${testId}/questions`);
  return response.data;
};

export const submitAnswers = async (testId, userId, answers) => {
  const response = await api.post(`/tests/${testId}/answers`, { userId, answers });
  return response.data;
};
