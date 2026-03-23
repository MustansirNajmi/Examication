import api from "./api";

export const getSubjects = () => {
  return api.get("/subjects/");
};

export const createSubject = (data) => {
  return api.post("/subjects/", data);
};

export const parseSyllabusAI = (data) => {
  return api.post("/subjects/ai-parse", data);
};
