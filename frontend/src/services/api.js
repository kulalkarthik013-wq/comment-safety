import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const checkComment = async (username, comment_text) => {
  const response = await api.post("/comments/check", {
    username,
    comment_text,
  });

  return response.data;
};

export const createComment = async (username, comment_text) => {
  const response = await api.post("/comments", {
    username,
    comment_text,
  });

  return response.data;
};

export const getComments = async () => {
  const response = await api.get("/comments");

  return response.data;
};

export const getStats = async () => {
  const response = await api.get("/comments/stats");

  return response.data;
};
export const searchComments = async (query) => {
    const response = await api.get(`/comments/search?query=${query}`);
    return response.data;
};

export default api;