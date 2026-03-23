import ReactMarkdown from "react-markdown";
import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuestionsByTopic } from "../services/questions";
import { toggleBookmark, isBookmarked } from "../services/bookmarks";
import { deleteQuestion } from "../services/questions";
import { AuthContext } from "../context/AuthContext";

const QuestionDetail = () => {
  const { subjectId, topicId, questionId } = useParams();
  const navigate = useNavigate();
  const { role } = useContext(AuthContext);

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [bookmarkState, setBookmarkState] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuestions();
  }, [subjectId, topicId, questionId]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getQuestionsByTopic(subjectId, topicId);
      const data = res.data;

      setQuestions(data);

      const index = data.findIndex(q => q._id === questionId);
      setCurrentIndex(index);

      if (index !== -1) {
        setBookmarkState(isBookmarked(data[index]._id));
      }

    } catch (err) {
      console.error(err);
      setError("Failed to load question");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6">Loading question...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (currentIndex === -1)
    return <div className="p-6 text-gray-500">Question not found.</div>;

  const question = questions[currentIndex];
  const prev = questions[currentIndex - 1];
  const next = questions[currentIndex + 1];

  const handleDelete = async () => {
    try {
      await deleteQuestion(question._id);

      if (next) {
        navigate(
          `/subjects/${subjectId}/topics/${topicId}/questions/${next._id}`
        );
      } else if (prev) {
        navigate(
          `/subjects/${subjectId}/topics/${topicId}/questions/${prev._id}`
        );
      } else {
        navigate(`/subjects/${subjectId}/topics/${topicId}`);
      }
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <div className="p-6 space-y-6">

      <div className="bg-white shadow rounded-xl p-5 space-y-4">
        <div className="font-medium text-lg">
          {question.question_text}
        </div>

        <div className="bg-gray-50 p-4 rounded space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Answer</span>

            <button
              onClick={() => {
                const status = toggleBookmark({
                  questionId: question._id,
                  questionText: question.question_text,
                  subjectId,
                  topicId
                });
                setBookmarkState(status);
              }}
              className="text-sm px-3 py-1 rounded border hover:bg-gray-100"
            >
              {bookmarkState ? "★ Bookmarked" : "☆ Bookmark"}
            </button>

            {(role === "writer" || role === "admin") && (
              <button
                onClick={handleDelete}
                className="text-sm px-3 py-1 rounded border text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            )}
          </div>

          <ReactMarkdown>
            {question.ai_answer || "No answer available"}
          </ReactMarkdown>
        </div>
      </div>

            {/* ---------- BOTTOM NAVIGATION ---------- */}
            <div className="flex justify-between items-center pt-6">

            <button
                disabled={!prev}
                onClick={() =>
                navigate(
                    `/subjects/${subjectId}/topics/${topicId}/questions/${prev._id}`
                )
                }
                className="px-5 py-2 rounded-lg border bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
                ← Previous
            </button>

            <button
                disabled={!next}
                onClick={() =>
                navigate(
                    `/subjects/${subjectId}/topics/${topicId}/questions/${next._id}`
                )
                }
                className="px-5 py-2 rounded-lg border bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
                Next →
            </button>

            </div>

    </div>
  );
};

export default QuestionDetail;