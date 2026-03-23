import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/images/examication_logo.png";
import { searchTopics } from "../../services/search";

const Header = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [show, setShow] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1); // ✅ highlighted item
  const searchRef = useRef(null);
  const listRef = useRef(null);

  // ---------- debounce search ----------
  useEffect(() => {
    
  if (query.trim().length < 2) {
    setResults([]);
    setShow(false);
    setLoading(false);
    setActiveIndex(-1);
    return;
  }

  const t = setTimeout(async () => {
    try {
      setLoading(true); // added
      const res = await searchTopics(query);
      setResults(res.data || []);
      setShow(true);
      setActiveIndex(-1);
      } catch {
        setResults([]);
        setShow(true); // still show dropdown to show "no results"
      } finally {
        setLoading(false); // added
      }
      }, 500);

      return () => clearTimeout(t);
      }, [query]);  

  // ---------- click outside to close ----------
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShow(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  // ---------- keyboard control ----------
  const handleKeyDown = (e) => {
    if (!show) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(i =>
        i < results.length - 1 ? i + 1 : i
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(i =>
        i > 0 ? i - 1 : 0
      );
    }

    if (e.key === "Enter") {
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex]);
      }
    }

    if (e.key === "Escape") {
      setShow(false);
      setActiveIndex(-1);
    }
  };

  // ---------- auto scroll highlighted ----------
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = listRef.current.children[activeIndex];
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const handleSelect = (item) => {
    setQuery("");
    setShow(false);
    setActiveIndex(-1);
    navigate(`/subjects/${item.subject_id}/topics/${item.topic_id}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="h-16 px-4 flex items-center gap-4">

        {/* mobile toggle */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded hover:bg-gray-100"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* logo */}
        <div className="flex items-center gap-3">
          <img src={logo} alt="Examication Logo" className="h-10 w-10" />
          <span className="text-xl font-bold text-gray-800">
            Examication
          </span>
        </div>

        {/* ---------- SEARCH ---------- */}
        <div
          ref={searchRef} // ✅ attach ref
          className="relative ml-auto w-full max-w-xs md:max-w-sm"
        >

          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown} // ✅ keyboard hook
            onFocus={() => query.length >= 2 && setShow(true)} // reopen if results exist
            placeholder="Search topic..."
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {show && (
            <div
              ref={listRef}
              className="absolute top-11 left-0 right-0 bg-white border rounded-lg shadow-lg max-h-80 overflow-y-auto z-50"
            >

              {/* loading */}
              {loading && (
                <div className="px-3 py-3 text-sm text-gray-500">
                  Searching...
                </div>
              )}

              {/* no results */}
              {!loading && results.length === 0 && (
                <div className="px-3 py-3 text-sm text-gray-500">
                  Nothing found
                </div>
              )}

              {/* results */}
              {!loading && results.map((r, i) => (
                <button
                  key={r.topic_id}
                  onClick={() => handleSelect(r)}
                  className={`w-full text-left px-3 py-2 text-sm
                    hover:bg-gray-100
                    ${i === activeIndex ? "bg-blue-50" : ""}`}
                >
                  <div className="font-medium">
                    {r.topic_name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {r.subject_name} • Unit {r.unit_number}
                  </div>
                </button>
              ))}

            </div>
          )}

        </div>

      </div>
    </header>
  );
};

export default Header;
