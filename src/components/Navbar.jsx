import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { signOut } from "firebase/auth";
import { LogOut, ChevronDown } from "lucide-react";
import { auth } from "../firebase/config";
import { clearUser } from "../features/auth/authslice";

export default function Navbar() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : "U";
  const userName = user?.email ? user.email.split("@")[0] : "Account";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    dispatch(clearUser());
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-mark">JT</div>
          <span className="brand-title">JobTrack</span>
          <span className="brand-divider">/</span>
          <span className="brand-workspace">Applications</span>
        </div>

        <div className="nav-right">
          <div className="user-menu-wrapper" ref={menuRef}>
            <button
              type="button"
              className="user-menu-trigger"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="user-avatar">{userInitial}</span>
              <span className="user-email-short">{userName}</span>
              <ChevronDown size={14} color="#71717a" />
            </button>

            {menuOpen && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-label">Signed in as</div>
                  <div className="dropdown-email">{user?.email}</div>
                </div>
                <button
                  type="button"
                  className="dropdown-item-danger"
                  onClick={handleLogout}
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}