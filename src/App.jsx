import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider, useDispatch, useSelector } from "react-redux";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Briefcase, LogOut } from "lucide-react";
import { auth } from "./firebase/config";
import { store } from "./app/store";
import { setUser, clearUser } from "./features/auth/authslice";
import ProtectedRoute from "./components/ProtectedRoute";
import AddJobForm from "./features/jobs/AddJobForm";
import Login from "./pages/Login";
import Register from "./pages/Register";

function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [recentJobs, setRecentJobs] = useState([]);
  const [toast, setToast] = useState("");

  const handleLogout = async () => {
    await signOut(auth);
    dispatch(clearUser());
  };

  const handleJobAdded = (job) => {
    setRecentJobs((prev) => [job, ...prev]);
    setToast(`Saved "${job.position}" at ${job.company}.`);
    setTimeout(() => setToast(""), 3500);
  };

  const totalCount = recentJobs.length;
  const interviewCount = recentJobs.filter((j) => j.status === "Interview").length;
  const offerCount = recentJobs.filter((j) => j.status === "Offer").length;

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-badge">
              <Briefcase size={18} />
            </span>
            <span>JobTrack</span>
          </div>

          <div className="nav-actions">
            <span className="user-pill">{user?.email}</span>
            <button onClick={handleLogout} className="btn-outline-danger">
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="dashboard-container">
        <header className="dashboard-header">
          <h1>Applications Overview</h1>
          <p>Track roles, interview stages, and application links in one workspace.</p>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Session Added</div>
            <div className="stat-value">{totalCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Interviews</div>
            <div className="stat-value">{interviewCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Offers</div>
            <div className="stat-value">{offerCount}</div>
          </div>
        </section>

        {toast && <div className="success-alert">{toast}</div>}

        <AddJobForm onJobAdded={handleJobAdded} />
      </main>
    </div>
  );
}

function AppRoutes() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        dispatch(
          setUser({
            uid: currentUser.uid,
            email: currentUser.email,
          })
        );
      } else {
        dispatch(clearUser());
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/" replace /> : <Register />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppRoutes />
    </Provider>
  );
}