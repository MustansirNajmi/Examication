import api from "./api";

// Get questions by topic
export const getQuestionsByTopic = (subjectId, topicId) => {
  return api.get(`/questions/subject/${subjectId}/topic/${topicId}`);
};

// Get questions by unit
export const getQuestionsByUnit = (subjectId, unitNumber) => {
  return api.get(`/questions/subject/${subjectId}/unit/${unitNumber}`);
};

// Submit new question (writer/admin only)
export const submitQuestion = (data) => {
  return api.post("/questions/", data);
};

export const deleteQuestion = (questionId) =>{
  api.delete(`/questions/${questionId}`);
};

// AI + Create Question
// export const createQuestion = (data) => {
//   return api.post("/questions/", data);
// };
