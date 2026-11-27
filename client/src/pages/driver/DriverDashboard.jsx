import React from "react";

function DriverDashboard() {
  const driver = {
    name: "Rajesh Kumar",
    driverId: "DRV001",
    contact: "9876543210",
    busNumber: "BUS-101",
    route: "College - City Centre",
    departureTime: "8:00 AM",
    returnTime: "4:30 PM",
    stops: ["Main Bus Stop", "City Centre", "College Gate"],
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Driver Dashboard</h1>
        <p>College Bus and Transportation Management System</p>
      </header>

      <section style={styles.welcome}>
        <h2>Welcome, {driver.name}!</h2>
        <p>Here is your assigned transportation information.</p>
      </section>

      <section style={styles.grid}>
        <div style={styles.card}>
          <h3>Driver Information</h3>
          <p><strong>Name:</strong> {driver.name}</p>
          <p><strong>Driver ID:</strong> {driver.driverId}</p>
          <p><strong>Contact:</strong> {driver.contact}</p>
        </div>

        <div style={styles.card}>
          <h3>Assigned Bus</h3>
          <p><strong>Bus Number:</strong> {driver.busNumber}</p>
        </div>

        <div style={styles.card}>
          <h3>Route Schedule</h3>
          <p><strong>Route:</strong> {driver.route}</p>
          <p><strong>Departure:</strong> {driver.departureTime}</p>
          <p><strong>Return:</strong> {driver.returnTime}</p>
        </div>

        <div style={styles.card}>
          <h3>Pickup Stops</h3>
          <ol>
            {driver.stops.map((stop, index) => (
              <li key={index} style={{ marginBottom: "10px" }}>
                {stop}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer style={styles.footer}>
        <p>College Bus Transportation System © 2026</p>
      </footer>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "30px",
    backgroundColor: "#f1f5f9",
    fontFamily: "Arial, sans-serif",
    color: "#1e293b",
  },
  header: {
    backgroundColor: "#166534",
    color: "white",
    padding: "25px",
    borderRadius: "10px",
    textAlign: "center",
  },
  welcome: {
    margin: "25px 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  footer: {
    textAlign: "center",
    marginTop: "40px",
    color: "#64748b",
  },
};

export default DriverDashboard;