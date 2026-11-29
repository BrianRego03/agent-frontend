
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import type { UserDto, RegisterUserRequest } from "../services/types";

function RegisterPage() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    async function handleRegister(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6 || password.length > 25) {
            setError("Password must be between 6 and 25 characters.");
            return;
        }

        setLoading(true);

        const request: RegisterUserRequest = {
            name: name,
            email: email,
            password: password
        };

        try {

            const user = await apiRequest<UserDto>("/users", {
                method: "POST",
                body: JSON.stringify(request)
            });

            setSuccess(`Account created successfully for ${user.name}.`);

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {

            const apiError = err as {
                status: number;
                data: Record<string, string> | null;
            };

            if (apiError.status === 400) {

                const messages = apiError.data
                    ? Object.values(apiError.data)
                    : [];

                setError(messages.join(", ") || "Invalid registration details.");

            } else {

                setError("Unable to create your account. Please try again.");

            }

        } finally {

            setLoading(false);

        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card">

                <Link to="/" className="auth-brand">
                    <span className="brand-icon">A</span>
                    Agent Portal
                </Link>

                <div className="auth-heading">
                    <span>CREATE YOUR ACCOUNT</span>
                    <h1>Get started.</h1>
                    <p>Enter your details to create your account.</p>
                </div>

                <form onSubmit={handleRegister}>

                    <div className="form-group">
                        <label htmlFor="name">Full name</label>

                        <input
                            id="name"
                            type="text"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email address</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="john@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            maxLength={255}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={6}
                            maxLength={25}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm password</label>

                        <input
                            id="confirmPassword"
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <div className="auth-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="auth-success">
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create account →"}
                    </button>

                </form>

                <div className="auth-switch">
                    Already have an account?
                    <Link to="/login"> Sign in</Link>
                </div>

            </div>

        </div>
    );
}

export default RegisterPage;
