import api from './api';

export const getPendingWriterRequests = async () => {
    const response = await api.get('/admin/writer-requests');
    return response.data;
};

export const approveWriterRequest = async (requestId) => {
    const response = await api.post(`/admin/writer-requests/${requestId}/approve`);
    return response.data;
};

export const rejectWriterRequest = async (requestId) => {
    const response = await api.post(`/admin/writer-requests/${requestId}/reject`);
    return response.data;
};
