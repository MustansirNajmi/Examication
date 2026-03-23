import api from "./api";

export const searchTopics = (query) => {
  return api.get(`/search/topics?q=${query}`);
};
