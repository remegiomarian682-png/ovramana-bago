
import { useState } from "react";
function Register({
    onSubmit,
    onLogin,
    message = "",
    registrationSucceeded = false,
    loading = false
}) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const handleSignup = (e) => {
        e.preventDefault();

        // Check if passwords match
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");
        onSubmit({ username, email, password });
    };

    return (
        <div className="ngilo-user">
            <div className="user-login">

                <h2 className="auth-heading">Sign Up</h2>

                <form onSubmit={handleSignup} autoComplete="off">

                    <label>Username</label>
                    <input
                        type="text"
                        placeholder="Username"
                        autoComplete="off"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>

                    <div className="register-form__password-field">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            className="register-form__password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    <label>Confirm Password</label>

                    <div className="register-form__password-field">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm Password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            className="register-form__password-toggle"
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                        >
                            {showConfirmPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    {error && (
                        <p className="register-form__error">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className={registrationSucceeded
                            ? "register-form__success"
                            : "register-form__error"}>
                            {message}
                        </p>
                    )}

                    {!registrationSucceeded && (
                        <button className="user-btn" type="submit" disabled={loading}>
                        {loading ? "Signing up..." : "Sign Up"}
                        </button>
                    )}

                </form>

                <button className="log" type="button" onClick={onLogin}>
                    {registrationSucceeded ? "Continue to Log In" : "Go back to Log In"}
                </button>

            </div>
        </div>
    );
}

export default Register;