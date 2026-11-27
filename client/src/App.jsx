import React, { useState } from "react";

import Login from "./pages/Login";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentManagement from "./pages/admin/StudentManagement";
import StudentAllocation from "./pages/admin/StudentAllocation";
import DriverDashboard from "./pages/driver/DriverDashboard";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      return savedUser?.role === "admin" ? "management" : "dashboard";
    } catch {
      return "dashboard";
    }
  });

  if (!token || !user) {
    return (
      <Login
        onLogin={(loggedInUser) => {
          setToken(localStorage.getItem("token"));
          setUser(loggedInUser);
          setCurrentPage(
            loggedInUser.role === "admin" ? "management" : "dashboard"
          );
        }}
      />
    );
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setCurrentPage("dashboard");
  };

  return (
    <div>
      <nav style={styles.navbar}>
        <h2 style={styles.title}>College Transport System</h2>

        <span style={styles.user}>
          Welcome, {user.name} ({user.role})
        </span>

        {user.role === "student" && (
          <button
            style={styles.button}
            onClick={() => setCurrentPage("dashboard")}
          >
            Student Dashboard
          </button>
        )}

        {user.role === "admin" && (
          <>
            <button
              style={styles.button}
              onClick={() => setCurrentPage("management")}
            >
              Student Management
            </button>

            <button
              style={styles.button}
              onClick={() => setCurrentPage("allocation")}
            >
              Student Allocation
            </button>
          </>
        )}

        {user.role === "driver" && (
          <button
            style={styles.button}
            onClick={() => setCurrentPage("driver")}
          >
            Driver Dashboard
          </button>
        )}

        <button style={styles.logout} onClick={handleLogout}>
          Logout
        </button>
      </nav>

      {user.role === "student" && <StudentDashboard />}

      {user.role === "admin" && currentPage === "management" && (
        <StudentManagement />
      )}

      {user.role === "admin" && currentPage === "allocation" && (
        <StudentAllocation />
      )}

      {user.role === "driver" && <DriverDashboard />}
    </div>
  );
}

const styles = {
  navbar: {
    backgroundColor: "#0f172a",
    padding: "15px 25px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  title: {
    color: "white",
    marginRight: "20px",
  },

  user: {
    color: "white",
    marginRight: "10px",
  },

  button: {
    padding: "10px 15px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },

  logout: {
    padding: "10px 15px",
    backgroundColor: "#dc2626",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default App;