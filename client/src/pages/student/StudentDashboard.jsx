import { useEffect, useState } from "react";
import API from "../../services/api";

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [allocation, setAllocation] = useState(null);
  const [message, setMessage] = useState("Loading student information...");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const studentResponse = await API.get("/students/me");
        setStudent(studentResponse.data.student);

        try {
          const allocationResponse = await API.get("/allocations/me");
          const allocations = allocationResponse.data.allocations || [];
          setAllocation(allocations[0] || null);
        } catch (error) {
          setAllocation(null);
        }

        setMessage("");
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            "Unable to load student profile. Please check authentication."
        );
      }
    };

    fetchDashboard();
  }, []);

  if (message) {
    return <div className="p-6">{message}</div>;
  }

  if (!student) {
    return <div className="p-6">Student profile not found.</div>;
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Student Dashboard
      </h1>

      <div className="mb-6 rounded-lg border p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">
          Student Information
        </h2>

        <p><strong>Name:</strong> {student.name}</p>
        <p><strong>Student ID:</strong> {student.studentId}</p>
        <p><strong>Department:</strong> {student.department}</p>
        <p><strong>Year:</strong> {student.year}</p>
        <p><strong>Phone:</strong> {student.phone || "Not provided"}</p>
      </div>

      <div className="rounded-lg border p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">
          My Bus Allocation
        </h2>

        {allocation ? (
          <>
            <p>
              <strong>Bus:</strong>{" "}
              {allocation.busId?.busNumber || "Not available"}
            </p>

            <p>
              <strong>Route:</strong>{" "}
              {allocation.routeId?.name || "Not available"}
            </p>

            <p>
              <strong>Pickup Stop:</strong>{" "}
              {allocation.stopId?.name || "Not available"}
            </p>

            <p>
              <strong>Status:</strong> {allocation.status}
            </p>

            {allocation.scheduleId && (
              <>
                <p>
                  <strong>Departure:</strong>{" "}
                  {allocation.scheduleId.departureTime || "Not available"}
                </p>

                <p>
                  <strong>Arrival:</strong>{" "}
                  {allocation.scheduleId.arrivalTime || "Not available"}
                </p>
              </>
            )}
          </>
        ) : (
          <p>No active bus allocation found.</p>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;