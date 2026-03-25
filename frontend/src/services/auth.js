import api from './api';

export const requestWriter = async (userData) => {
    const response = await api.post('/auth/request-writer', userData);
    return response.data;
};
