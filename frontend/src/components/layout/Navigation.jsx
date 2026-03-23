import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getSubjects } from "../../services/subjects";

const Navigation = ({ isOpen, closeSidebar }) => {
  const [subjects, setSubjects] = useState([]);
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [expandedUnits, setExpandedUnits] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      const res = await getSubjects();
      setSubjects(res.data);
    } catch (err) {
      console.error("Failed to load subjects", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubject = (id) => {
    setExpandedSubjects(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleUnit = (id) => {
    setExpandedUnits(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // close sidebar when nav link clicked (mobile UX)
  const handleNavClick = () => {
    if (closeSidebar) closeSidebar();
  };

  return (
    <>
      {/* ---------- Mobile Overlay ---------- */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        />
      )}

      {/* ---------- Sidebar ---------- */}
      <aside
        className={`
          fixed top-0 left-0 h-screen w-72 bg-white border-r p-4 z-50
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:fixed lg:z-40
          overflow-y-auto
        `}
      >

        {/* ---------- Top Links ---------- */}
        <NavLink
          to="/"
          onClick={handleNavClick}
          className="block px-3 py-2 rounded hover:bg-gray-100"
        >
          Home
        </NavLink>

        <div className="mt-4 font-semibold text-gray-500 text-sm">
          Subjects
        </div>

        {/* ---------- Loading ---------- */}
        {loading && (
          <div className="text-sm text-gray-400 mt-2">
            Loading subjects...
          </div>
        )}

        {/* ---------- Tree ---------- */}
        {subjects.map(subject => (
          <div key={subject._id} className="mt-2">

            <button
              onClick={() => toggleSubject(subject._id)}
              className="w-full flex justify-between px-3 py-2 rounded hover:bg-gray-100 font-medium"
            >
              <span>{subject.subject_name}</span>
              <span>{expandedSubjects[subject._id] ? "▾" : "▸"}</span>
            </button>

            {expandedSubjects[subject._id] && (
              <div className="ml-4 border-l pl-3">

                {subject.units?.map(unit => (
                  <div key={unit._id}>

                    <button
                      onClick={() => toggleUnit(unit._id)}
                      className="w-full flex justify-between px-2 py-1 text-sm hover:bg-gray-50 rounded"
                    >
                      <span>
                        Unit {unit.unit_number}: {unit.unit_title}
                      </span>
                      <span>{expandedUnits[unit._id] ? "▾" : "▸"}</span>
                    </button>

                    {expandedUnits[unit._id] && (
                      <div className="ml-4">
                        {unit.topics?.map(topic => (
                          <NavLink
                            key={topic._id}
                            to={`/subjects/${subject._id}/topics/${topic._id}`}
                            onClick={handleNavClick}
                            className={({ isActive }) =>
                              `block px-2 py-1 text-sm rounded ${
                                isActive
                                  ? "bg-blue-50 text-blue-700"
                                  : "hover:bg-gray-50"
                              }`
                            }
                          >
                            {topic.name}
                          </NavLink>
                        ))}
                      </div>
                    )}

                  </div>
                ))}

              </div>
            )}

          </div>
        ))}

        {/* ---------- Bottom ---------- */}
        <div className="mt-6 border-t pt-4 space-y-1">
          <NavLink to="/bookmarks" onClick={handleNavClick} className="block px-3 py-2 rounded hover:bg-gray-100">
            Bookmarks
          </NavLink>
          <NavLink to="/contact" onClick={handleNavClick} className="block px-3 py-2 rounded hover:bg-gray-100">
            Contact
          </NavLink>
          <NavLink to="/contribute" onClick={handleNavClick} className="block px-3 py-2 rounded hover:bg-gray-100">
            Contribute
          </NavLink>
        </div>

      </aside>
    </>
  );
};

export default Navigation;
 