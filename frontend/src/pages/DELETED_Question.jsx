import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQuestionsByTopic } from "../services/questions";
import { toggleBookmark, isBookmarked } from "../services/bookmarks";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { deleteQuestion } from "../services/questions";

const Question = () => {
  const { subjectId, topicId } = useParams();
  const [bookmarkState, setBookmarkState] = useState({});
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { role } = useContext(AuthContext);

  useEffect(() => {
    loadQuestions();
  }, [subjectId, topicId]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getQuestionsByTopic(subjectId, topicId);
      setQuestions(res.data);

    } catch (err) {
      console.error(err);
      setError("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  // ----------BOOKMARK----------
  useEffect(() => {
  const map = {};
  questions.forEach(q => {
    map[q._id] = isBookmarked(q._id);
  });
  setBookmarkState(map);
}, [questions]);

  // ------delete button------
  const handleDelete = async (id) => {
  try {
    await deleteQuestion(id);

    // remove from UI immediately — no refetch needed
    setQuestions(prev => prev.filter(q => q._id !== id));

  } catch (err) {
    console.error(err);
    alert("Delete failed");
  }
};


  // ---------- STATES ----------

  if (loading) {
    return <div className="p-6">Loading questions...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  if (questions.length === 0) {
    return (
      <div className="p-6 text-gray-500">
        No questions found for this topic.
      </div>
    );
  }

  // ---------- VIEW ----------

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl font-semibold">
        Topic Questions
      </h1>

      {questions.map((q, idx) => (
        <div
          key={q._id}
          className="bg-white shadow rounded-xl p-5 space-y-3"
        >

          <div className="font-medium text-lg">
            Q{idx + 1}. {q.question_text}
          </div>

          <div className="bg-gray-50 p-4 rounded">

            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">
                Answer
              </span>

{/* ---------BOOKMARK BUTTON------------ */}
            <button
                onClick={() => {
                  const status = toggleBookmark({
                    questionId: q._id,
                    questionText: q.question_text,
                    subjectId,
                    subjectName: q.subject_name,   // if available
                    topicId,
                    topicName: q.topic_name        // if available
                  });

                  setBookmarkState(prev => ({
                    ...prev,
                    [q._id]: status
                  }));
                }}
                className="text-sm px-3 py-1 rounded border hover:bg-gray-100 transition"
              >
                {bookmarkState[q._id] ? "★ Bookmarked" : "☆ Bookmark"}
              </button>

                  {/* ----delete button---- */}
              {(role === "writer" || role === "admin") && (
              <button
                onClick={() => handleDelete(q._id)}
                className="text-sm px-3 py-1 rounded border text-red-600 hover:bg-red-50 transition"
              >
                Delete
              </button>
            )}


            </div>
            <div className="text-xs text-gray-400">
            Unit: {q.unit_number}
          </div>
                
                 

            <div className="
              prose max-w-none
              prose-h1:text-2xl
              prose-h2:text-xl
              prose-h3:text-lg
              prose-h4:text-base
            ">
              <ReactMarkdown>
                {q.ai_answer || "No answer available"}
              </ReactMarkdown>
            </div>

          </div>

          {/* Optional meta */}
          

        </div>
      ))}

    </div>
  );
};

export default Question;
