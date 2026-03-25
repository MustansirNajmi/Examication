import { useState } from 'react';
import { requestWriter } from '../services/auth';
import './WriterSignup.css';

const WriterSignup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        qualification: '',
        reason: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await requestWriter(formData);
            setSuccess('Request submitted successfully! Awaiting admin approval.');
            setFormData({ name: '', email: '', password: '', qualification: '', reason: '' });
        } catch (err) {
            setError(err.response?.data?.detail || 'An error occurred during signup.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="writer-signup-container">
            <div className="writer-signup-card">
                <h2>Become a Writer</h2>
                <p className="subtitle">Join our platform and start contributing questions.</p>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit} className="writer-signup-form">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" />
                    </div>

                    <div className="form-group">
                        <label>Qualifications</label>
                        <input type="text" name="qualification" value={formData.qualification} onChange={handleChange} required placeholder="e.g. PhD in Computer Science" />
                    </div>

                    <div className="form-group">
                        <label>Why do you want to write for us?</label>
                        <textarea name="reason" value={formData.reason} onChange={handleChange} required rows="4" placeholder="I have 10 years of experience..."></textarea>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default WriterSignup;
