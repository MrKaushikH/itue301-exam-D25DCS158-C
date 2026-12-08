import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { isAuthenticated, customer, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  function navClass(path) {
    return location.pathname === path ? "nav-link active" : "nav-link";
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={isAuthenticated ? "/my-parcels" : "/"} className="brand">
          <span className="brand-badge">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!isAuthenticated ? (
            <Link to="/" className={navClass("/")}>
              Login
            </Link>
          ) : (
            <>
              <Link to="/book" className={navClass("/book")}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={navClass("/my-parcels")}>
                My Parcels
              </Link>
              {role === "agent" && (
                <Link to="/agent" className={navClass("/agent")}>
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {isAuthenticated && (
          <div className="nav-user">
            <span>{customer?.name}</span>
            <span className="role-pill">{role}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
