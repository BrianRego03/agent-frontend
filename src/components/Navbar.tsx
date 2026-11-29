
import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                <span className="brand-icon">A</span>
                <span>Agent<span className="brand-light">Portal</span></span>
            </Link>

            <div className="navbar-links">
                <Link to="/login" className="nav-login">
                    Login
                </Link>

                <Link to="/register" className="nav-register">
                    Get Started
                    <span>→</span>
                </Link>
            </div>
        </nav>
    );
}

export default Navbar;
