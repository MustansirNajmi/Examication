import { useEffect, useState } from "react";
import { getSubjects } from "../services/subjects";
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { role } = useAuth();

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      setLoading(true);
      const resp = await getSubjects();
      setSubjects(resp.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load subjects");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading subjects...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

 return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Subjects</h1>

      <div className="grid gap-4">
        {subjects.map((s) => (
          <div key={s._id} className="border p-4 rounded">
            <h2 className="font-semibold">{s.subject_name}</h2>
            <p className="text-sm text-gray-600">{s.course_code}</p>

            {(role === "writer" || role === "admin") && (
              <Link
                to={`/subjects/manage/${s._id}`}
                className="text-sm text-blue-600 underline mt-2 inline-block"
              >
                Manage Structure
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Subjects;