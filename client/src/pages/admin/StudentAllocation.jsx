import { useEffect, useState } from "react";
import API from "../../services/api";

const initialForm = {
  studentId: "",
  busId: "",
  routeId: "",
  stopId: "",
  scheduleId: "",
};

function StudentAllocation() {
  const [students, setStudents] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    setLoading(true);

    try {
      const [studentRes, busRes, routeRes, allocationRes] =
        await Promise.all([
          API.get("/students"),
          API.get("/buses"),
          API.get("/routes"),
          API.get("/allocations"),
        ]);

      setStudents(studentRes.data.students || []);
      setBuses(busRes.data.buses || []);
      setRoutes(routeRes.data.routes || []);
      setAllocations(allocationRes.data.allocations || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to load allocation information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = async (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "routeId"
        ? { stopId: "", scheduleId: "" }
        : {}),
    }));

    if (name === "routeId") {
      setStops([]);

      if (value) {
        try {
          const response = await API.get(`/routes/${value}/stops`);
          setStops(response.data.stops || []);
        } catch (error) {
          setMessage(
            error.response?.data?.message ||
              "Unable to load stops for this route."
          );
        }
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setMessage("");

    try {
      const payload = {
        ...form,
        scheduleId: form.scheduleId.trim() || undefined,
      };

      await API.post("/allocations", payload);

      setMessage("Student allocated successfully!");
      setForm(initialForm);
      setStops([]);

      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Student allocation failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await API.put(`/allocations/${id}/cancel`);

      setMessage("Allocation cancelled successfully!");

      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to cancel allocation."
      );
    }
  };

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Student Bus Allocation
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mb-8 grid gap-4 rounded-lg border p-5"
      >
        <h2 className="text-lg font-semibold">
          Allocate Bus to Student
        </h2>

        <label className="font-semibold">Select Student</label>
        <select
          name="studentId"
          value={form.studentId}
          onChange={handleChange}
          className="rounded border p-2"
          required
        >
          <option value="">Choose Student</option>

          {students.map((student) => (
            <option key={student._id} value={student._id}>
              {student.name} - {student.studentId}
            </option>
          ))}
        </select>

        <label className="font-semibold">Select Bus</label>
        <select
          name="busId"
          value={form.busId}
          onChange={handleChange}
          className="rounded border p-2"
          required
        >
          <option value="">Choose Bus</option>

          {buses.map((bus) => (
            <option key={bus._id} value={bus._id}>
              {bus.busNumber} - Capacity: {bus.capacity}
            </option>
          ))}
        </select>

        <label className="font-semibold">Select Route</label>
        <select
          name="routeId"
          value={form.routeId}
          onChange={handleChange}
          className="rounded border p-2"
          required
        >
          <option value="">Choose Route</option>

          {routes.map((route) => (
            <option key={route._id} value={route._id}>
              {route.name}
            </option>
          ))}
        </select>

        <label className="font-semibold">Select Stop</label>
        <select
          name="stopId"
          value={form.stopId}
          onChange={handleChange}
          className="rounded border p-2"
          required
          disabled={!form.routeId}
        >
          <option value="">Choose Stop</option>

          {stops.map((stop) => (
            <option key={stop._id} value={stop._id}>
              {stop.name}
            </option>
          ))}
        </select>

        <label className="font-semibold">
          Schedule ID (optional)
        </label>

        <input
          name="scheduleId"
          value={form.scheduleId}
          onChange={handleChange}
          placeholder="Enter Schedule ID if available"
          className="rounded border p-2"
        />

        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-blue-600 p-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Allocating..." : "Allocate Student"}
        </button>
      </form>

      {message && (
        <p className="mb-4 font-medium">{message}</p>
      )}

      <h2 className="mb-4 text-xl font-semibold">
        Allocation Records
      </h2>

      {loading ? (
        <p>Loading allocation records...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">Student</th>
                <th className="border p-2">Bus</th>
                <th className="border p-2">Route</th>
                <th className="border p-2">Stop</th>
                <th className="border p-2">Status</th>
                <th className="border p-2">Action</th>
              </tr>
            </thead>

            <tbody>
              {allocations.map((allocation) => (
                <tr key={allocation._id}>
                  <td className="border p-2">
                    {allocation.studentId?.name || "-"}
                  </td>

                  <td className="border p-2">
                    {allocation.busId?.busNumber || "-"}
                  </td>

                  <td className="border p-2">
                    {allocation.routeId?.name || "-"}
                  </td>

                  <td className="border p-2">
                    {allocation.stopId?.name || "-"}
                  </td>

                  <td className="border p-2">
                    {allocation.status}
                  </td>

                  <td className="border p-2">
                    {allocation.status === "active" && (
                      <button
                        onClick={() =>
                          handleCancel(allocation._id)
                        }
                        className="rounded bg-red-600 px-3 py-1 text-white"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {allocations.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="p-4 text-center"
                  >
                    No allocations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StudentAllocation;