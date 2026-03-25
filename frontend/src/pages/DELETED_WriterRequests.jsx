import { useState, useEffect } from 'react';
import { getPendingWriterRequests, approveWriterRequest, rejectWriterRequest } from '../services/admin';
import './WriterRequests.css';

const WriterRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const data = await getPendingWriterRequests();
            setRequests(data);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to fetch requests');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        setActionLoading(id);
        setError('');
        setSuccess('');
        try {
            await approveWriterRequest(id);
            setSuccess('Writer approved successfully.');
            setRequests(requests.filter(req => req._id !== id));
        } catch (err) {
            setError(err.response?.data?.detail || 'Approval failed');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (id) => {
        setActionLoading(id);
        setError('');
        setSuccess('');
        try {
            await rejectWriterRequest(id);
            setSuccess('Writer rejected.');
            setRequests(requests.filter(req => req._id !== id));
        } catch (err) {
            setError(err.response?.data?.detail || 'Rejection failed');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <div className="admin-loading">Loading requests...</div>;

    return (
        <div className="writer-requests-container">
            <div className="header-section">
                <h2>Writer Approvals</h2>
                <p>Manage pending writer applications</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {requests.length === 0 ? (
                <div className="empty-state">
                    <h3>No pending requests</h3>
                    <p>You're all caught up!</p>
                </div>
            ) : (
                <div className="requests-grid">
                    {requests.map((request) => (
                        <div key={request._id} className="request-card">
                            <div className="request-header">
                                <h3>{request.name}</h3>
                                <span className="date">{new Date(request.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="request-body">
                                <p><strong>Email:</strong> {request.email}</p>
                                <p><strong>Qualification:</strong> {request.qualification}</p>
                                <div className="reason-box">
                                    <strong>Why:</strong>
                                    <p>{request.reason}</p>
                                </div>
                            </div>
                            <div className="request-actions">
                                <button
                                    className="btn-approve"
                                    onClick={() => handleApprove(request._id)}
                                    disabled={actionLoading === request._id}
                                >
                                    {actionLoading === request._id ? 'Processing...' : 'Approve'}
                                </button>
                                <button
                                    className="btn-reject"
                                    onClick={() => handleReject(request._id)}
                                    disabled={actionLoading === request._id}
                                >
                                    {actionLoading === request._id ? 'Processing...' : 'Reject'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default WriterRequests;
