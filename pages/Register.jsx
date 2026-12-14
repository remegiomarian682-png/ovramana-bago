
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [registrationSucceeded, setRegistrationSucceeded] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e) => {
        e.preventDefault();

        // Check if passwords match
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");
        setMessage("");
        setRegistrationSucceeded(false);
        setLoading(true);

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password }),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || data.message || "Registration failed");
            }

            setMessage(
                `Account created successfully: ${data.username || username} (${data.email || email}). You can now log in.`
            );
            setRegistrationSucceeded(true);
        } catch (submitError) {
            setError(submitError.message || "Unable to register. Please try again.");
        } finally {
            setLoading(false);
        }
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
                        </button>
                    </div>

                    {error && (
                        <p className="auth-form-error" role="alert">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className={registrationSucceeded ? "auth-form-success" : "auth-form-error"}
                            role={registrationSucceeded ? "status" : "alert"}>
                            {message}
                        </p>
                    )}

                    {!registrationSucceeded && (
                        <button className="user-btn" type="submit" disabled={loading}>
                        {loading ? "Signing up..." : "Sign Up"}
                        </button>
                    )}

                </form>

                <button className="log" type="button" onClick={() => navigate("/login")}>
                    {registrationSucceeded ? "Continue to Log In" : "Go back to Log In"}
                </button>

            </div>
        </div>
    );
}

export default Register;
