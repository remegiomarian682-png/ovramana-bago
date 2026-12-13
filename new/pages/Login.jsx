import React, { useState } from 'react';
import './Login.css';

const Login = ({ onSubmit, onRegister, message = '', loading = false }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        onSubmit({ username, password });
    };

    return (
        <div className='ngilo-user'>
            <div className='user-login'>
                <h2>Log In</h2>
                <form onSubmit={handleLogin} autoComplete="off">
                    <label>Username</label>
                    <input
                    type="text"
                    autoComplete="off"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    />

                    <label>Password</label>
                    <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    />

                    <button className='user-btn' type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>

                {message && <p style={{ color: 'red' }}>{message}</p>}

                <button className='back'
                    onClick={onRegister}>No account?<br></br>Click to Sign up</button>
            </div>
        </div>
    );
};

export default Login;