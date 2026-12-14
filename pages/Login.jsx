import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
    const navigate = useNavigate();
    const [identity, setIdentity] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const normalizedIdentity = identity.trim();
            const loginIdentifier = normalizedIdentity.includes('@')
                ? { email: normalizedIdentity }
                : { username: normalizedIdentity };

            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...loginIdentifier, password }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || data.message || 'Login failed');
            }

            localStorage.setItem('user', JSON.stringify(data));
            if (data.userId != null) {
                localStorage.setItem('deadlineUserId', String(data.userId));
            }
            if (data.username) localStorage.setItem('deadlineUser', data.username);
            if (data.email) localStorage.setItem('deadlineEmail', data.email);
            localStorage.setItem('deadlineProfile', JSON.stringify({
                name: data.username || 'User Name',
                email: data.email || '',
            }));
            navigate('/home', { replace: true });
        } catch (error) {
            setMessage(error.message || 'Unable to sign in. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='ngilo-user'>
            <div className='user-login'>
                <h2>Log In</h2>
                <form onSubmit={handleLogin} autoComplete="off">
                    <label>Username or Email</label>
                    <input
                    type="text"
                    autoComplete="username"
                    placeholder="Username or Email"
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    required
                    />

                    <label>Password</label>
                    <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    />
                    <button className='user-btn' type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>

                {message && <p className="auth-form-error" role="alert">{message}</p>}

                <button className='back'
                    type="button"
                    onClick={() => navigate('/register')}>No account?<br></br>Click to Sign up</button>
            </div>
        </div>
    );
};

export default Login;
