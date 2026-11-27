import { useEffect, useState } from "react";
import API from "../../services/api";

function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const initialForm = {
    userId: "",
    studentId: "",
    name: "",
    department: "",
    year: "",
    phone: "",
  };

  const [form, setForm] = useState(initialForm);

  const fetchStudents = async () => {
    try {
      const response = await API.get("/students");
      setStudents(response.data.students || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load students."
      );
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      await API.post("/students", form);

      setMessage("Student profile created successfully!");
      setForm(initialForm);

      await fetchStudents();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to create student."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Student Management</h1>

      <form
        onSubmit={handleSubmit}
        className="mb-8 grid gap-4 rounded-lg border p-5"
      >
        <h2 className="text-lg font-semibold">Create Student Profile</h2>

        {[
          ["userId", "User ID"],
          ["studentId", "Student ID"],
          ["name", "Student Name"],
          ["department", "Department"],
          ["year", "Year"],
          ["phone", "Phone (optional)"],
        ].map(([field, label]) => (
          <label key={field} className="grid gap-1 font-medium">
            {label}
            <input
              name={field}
              value={form[field]}
              onChange={handleChange}
              placeholder={`Enter ${label}`}
              className="rounded border p-2"
              required={field !== "phone"}
            />
          </label>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-blue-600 p-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Adding Student..." : "Add Student"}
        </button>
      </form>

      {message && <p className="mb-4">{message}</p>}

      <h2 className="mb-4 text-xl font-semibold">Student Records</h2>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Student ID</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Department</th>
              <th className="border p-2">Year</th>
              <th className="border p-2">Phone</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td className="border p-2">{student.studentId}</td>
                <td className="border p-2">{student.name}</td>
                <td className="border p-2">{student.department}</td>
                <td className="border p-2">{student.year}</td>
                <td className="border p-2">{student.phone || "-"}</td>
              </tr>
            ))}

            {students.length === 0 && (
              <tr>
                <td colSpan="5" className="p-4 text-center">
                  No student records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StudentManagement;