import { useState, useEffect } from "react";
import {
  getPendingWriterRequests,
  approveWriterRequest,
  rejectWriterRequest,
} from "../services/admin";

export default function WriterRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getPendingWriterRequests();
      setRequests(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    setActionLoading(id);
    setError("");
    setSuccess("");
    try {
      await approveWriterRequest(id);
      setSuccess("Writer approved successfully.");
      setRequests(requests.filter((req) => req._id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || "Approval failed");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    setError("");
    setSuccess("");
    try {
      await rejectWriterRequest(id);
      setSuccess("Writer rejected.");
      setRequests(requests.filter((req) => req._id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || "Rejection failed");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-[50vh] text-gray-500 text-lg">
        Loading requests...
      </div>
    );

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 border-b pb-4">
        <h2 className="text-3xl font-bold text-gray-800">
          Writer Approvals
        </h2>
        <p className="text-gray-500 mt-1">
          Manage pending writer applications
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-700 border border-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 rounded-lg bg-green-100 text-green-700 border border-green-300">
          {success}
        </div>
      )}

      {/* Empty State */}
      {requests.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl text-gray-500">
          <h3 className="text-xl font-semibold">No pending requests</h3>
          <p className="mt-2">You're all caught up!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {requests.map((request) => (
            <div
              key={request._id}
              className="bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition flex flex-col"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-3 border-b pb-2">
                <h3 className="text-lg font-semibold text-gray-800">
                  {request.name}
                </h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {new Date(request.created_at).toLocaleDateString()}
                </span>
              </div>

              {/* Body */}
              <div className="text-sm text-gray-700 flex-grow">
                <p className="mb-1">
                  <strong>Email:</strong> {request.email}
                </p>
                <p className="mb-2">
                  <strong>Qualification:</strong> {request.qualification}
                </p>

                <div className="mt-3 bg-gray-50 p-3 rounded-lg border-l-4 border-blue-500">
                  <strong>Why:</strong>
                  <p className="mt-1 italic text-gray-600">
                    {request.reason}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => handleApprove(request._id)}
                  disabled={actionLoading === request._id}
                  className="flex-1 py-2 rounded-lg font-semibold bg-green-100 text-green-600 hover:bg-green-600 hover:text-white transition disabled:opacity-50"
                >
                  {actionLoading === request._id
                    ? "Processing..."
                    : "Approve"}
                </button>

                <button
                  onClick={() => handleReject(request._id)}
                  disabled={actionLoading === request._id}
                  className="flex-1 py-2 rounded-lg font-semibold bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition disabled:opacity-50"
                >
                  {actionLoading === request._id
                    ? "Processing..."
                    : "Reject"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}