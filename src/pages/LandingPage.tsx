
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function LandingPage() {
    return (
        <div className="landing-page">
            <Navbar />

            <main>
                <section className="hero">

                    <div className="hero-content">
                        <div className="hero-tag">
                            <span className="status-dot"></span>
                            YOUR PERSONAL WORKSPACE
                        </div>

                        <h1>
                            Everything you need.
                            <br />
                            <span>One place.</span>
                        </h1>

                        <p className="hero-description">
                            A smarter way to manage your workspace.
                            Sign in to access your account or create
                            an account to get started.
                        </p>

                        <div className="hero-actions">
                            <Link to="/register" className="primary-button">
                                Create your account
                                <span>→</span>
                            </Link>

                            <Link to="/login" className="secondary-button">
                                Sign in
                            </Link>
                        </div>

                        <div className="hero-note">
                            <span>✓</span>
                            Simple. Secure. Personal.
                        </div>
                    </div>

                    <div className="hero-visual">
                        <div className="visual-glow"></div>

                        <div className="dashboard-preview">

                            <div className="preview-header">
                                <div className="preview-brand">
                                    <span className="brand-icon">A</span>
                                    Agent Portal
                                </div>

                                <div className="preview-avatar">JD</div>
                            </div>

                            <div className="preview-body">
                                <span className="preview-label">
                                    YOUR WORKSPACE
                                </span>

                                <h3>Welcome back.</h3>

                                <p>Your personal space, all in one place.</p>

                                <div className="preview-card">
                                    <div className="preview-card-icon">
                                        ◈
                                    </div>

                                    <div>
                                        <strong>Your account</strong>
                                        <span>Manage your profile</span>
                                    </div>

                                    <span className="preview-arrow">→</span>
                                </div>

                                <div className="preview-card">
                                    <div className="preview-card-icon">
                                        ✓
                                    </div>

                                    <div>
                                        <strong>Secure access</strong>
                                        <span>Your session is protected</span>
                                    </div>

                                    <span className="preview-arrow">→</span>
                                </div>

                                <div className="preview-footer">
                                    <span className="status-dot"></span>
                                    YOUR SPACE IS READY
                                </div>
                            </div>
                        </div>

                        <div className="floating-label">
                            <span className="floating-check">✓</span>
                            Secure authentication
                        </div>
                    </div>

                </section>

                <section className="features">
                    <div className="section-heading">
                        <span>BUILT FOR SIMPLICITY</span>
                        <h2>A better way to get started.</h2>
                    </div>

                    <div className="feature-grid">

                        <div className="feature-card">
                            <div className="feature-icon">01</div>
                            <h3>Simple access</h3>
                            <p>
                                Create an account and access your
                                personal workspace in seconds.
                            </p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">02</div>
                            <h3>Secure by design</h3>
                            <p>
                                Token-based authentication keeps
                                your account access protected.
                            </p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">03</div>
                            <h3>Your own space</h3>
                            <p>
                                Access your personal profile and
                                account information whenever you need it.
                            </p>
                        </div>

                    </div>
                </section>
            </main>

            <footer className="landing-footer">
                <div className="footer-brand">
                    <span className="brand-icon">A</span>
                    Agent Portal
                </div>

                <span>© 2026 Agent Portal. All rights reserved.</span>
            </footer>
        </div>
    );
}

export default LandingPage;
