import { useEffect, useState } from "react";
import { getBookmarks } from "../services/bookmarks";
import { Link } from "react-router-dom";

const Bookmarks = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(getBookmarks());
  }, []);

  if (items.length === 0) {
    return <div className="p-6 text-gray-500">No bookmarks yet.</div>;
  }

  return (
    <div className="p-6 space-y-4 ">
      <h1 className="text-xl font-semibold">Bookmarked Questions</h1>

      {items.map(b => (
        <div key={b.questionId} className="bg-white p-4 rounded shadow">
          <div className="font-medium mb-2">
            {b.questionText}
          </div>

          <Link
            to={`/subjects/${b.subjectId}/topics/${b.topicId}`}
            className="text-blue-600 text-sm"
          >
            Go to Topic →
          </Link>
        </div>
      ))}
    </div>
  );
};

export default Bookmarks;
