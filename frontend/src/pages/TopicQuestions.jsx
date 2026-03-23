import ReactMarkdown from "react-markdown";
import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuestionsByTopic } from "../services/questions";
import { getSubjects } from "../services/subjects";
import { toggleBookmark, isBookmarked } from "../services/bookmarks";
import { deleteQuestion } from "../services/questions";
import { AuthContext } from "../context/AuthContext";

const TopicQuestions = () => {
  const { subjectId, topicId } = useParams();
  const navigate = useNavigate();
  const { role } = useContext(AuthContext);

  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentSubject, setCurrentSubject] = useState(null);
  const [currentUnit, setCurrentUnit] = useState(null);
  const [prevTopic, setPrevTopic] = useState(null);
  const [nextTopic, setNextTopic] = useState(null);

  useEffect(() => {
    loadData();
  }, [subjectId, topicId]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch both questions + subjects
      const [questionRes, subjectRes] = await Promise.all([
        getQuestionsByTopic(subjectId, topicId),
        getSubjects()
      ]);

      setQuestions(questionRes.data);
      setSubjects(subjectRes.data);

      const subject = subjectRes.data.find(s => s._id === subjectId);
      setCurrentSubject(subject);

      if (!subject) return;

      // Flatten all topics across all units
      const flattenedTopics = [];

      subject.units.forEach(unit => {
        unit.topics.forEach(topic => {
          flattenedTopics.push({
            ...topic,
            unitId: unit._id,
            unitTitle: unit.unit_title,
            unitNumber: unit.unit_number
          });
        });
      });

      const index = flattenedTopics.findIndex(t => t._id === topicId);

      if (index !== -1) {
        setCurrentUnit({
          title: flattenedTopics[index].unitTitle,
          number: flattenedTopics[index].unitNumber
        });

        setPrevTopic(flattenedTopics[index - 1] || null);
        setNextTopic(flattenedTopics[index + 1] || null);
      }

    } catch (err) {
      console.error(err);
      setError("Failed to load topic");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6">Loading topic...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6 space-y-8">

      {/* ---------- HEADER ---------- */}
      <div>
        <h1 className="text-2xl font-semibold">
          {currentSubject?.subject_name}
        </h1>

        <div className="text-gray-600 mt-1">
          Unit {currentUnit?.number}: {currentUnit?.title}
        </div>
      </div>

      {/* ---------- QUESTIONS ---------- */}
      {questions.length === 0 ? (
        <div className="text-gray-500">No questions found.</div>
      ) : (
        questions.map((q, index) => {
          const bookmarked = isBookmarked(q._id);

          return (
            <div
              key={q._id}
              className="bg-white shadow rounded-xl p-6 space-y-4"
            >
              <div className="font-medium text-lg">
                Q{index + 1}. {q.question_text}
              </div>

              <div className="bg-gray-50 p-4 rounded space-y-3">

                <div className="flex justify-between items-center">

                  <button
                    onClick={() => toggleBookmark({
                      questionId: q._id,
                      questionText: q.question_text,
                      subjectId,
                      topicId
                    })}
                    className="text-sm px-3 py-1 rounded border hover:bg-gray-100"
                  >
                    {bookmarked ? "★ Bookmarked" : "☆ Bookmark"}
                  </button>

                  {(role === "writer" || role === "admin") && (
                    <button
                      onClick={async () => {
                        await deleteQuestion(q._id);
                        loadData();
                      }}
                      className="text-sm px-3 py-1 rounded border text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}

                </div>

                <ReactMarkdown>
                  {q.ai_answer || "No answer available"}
                </ReactMarkdown>

              </div>
            </div>
          );
        })
      )}

      {/* ---------- TOPIC NAVIGATION ---------- */}
      <div className="flex justify-between items-center pt-8">

        <button
          disabled={!prevTopic}
          onClick={() =>
            navigate(`/subjects/${subjectId}/topics/${prevTopic._id}`)
          }
          className="px-5 py-2 rounded-lg border bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          ← Previous Topic
        </button>

        <button
          disabled={!nextTopic}
          onClick={() =>
            navigate(`/subjects/${subjectId}/topics/${nextTopic._id}`)
          }
          className="px-5 py-2 rounded-lg border bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Next Topic →
        </button>

      </div>

    </div>
  );
};

export default TopicQuestions;