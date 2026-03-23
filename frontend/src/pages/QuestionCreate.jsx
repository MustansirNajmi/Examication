import { useEffect, useState } from "react";
import { getSubjects } from "../services/subjects";
import { submitQuestion } from "../services/questions";
// import { bulkUploadQuestions } from "../services/writer";

const Stat = ({ label, v }) => (
  <div className="bg-white rounded-lg p-3 border text-center shadow-sm">
    <div className="text-lg font-bold">{v}</div>
    <div className="text-xs text-gray-500">{label}</div>
  </div>
);

const QuestionCreate = () => {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [status, setStatus] = useState("idle"); 
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // ---------- BULK STATE ----------
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkDryRun, setBulkDryRun] = useState(true);
  const [bulkSummary, setBulkSummary] = useState(null);
  const [progressCurrent, setProgressCurrent] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [progressQuestion, setProgressQuestion] = useState("");   


  // ---------- load subjects ----------
  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSubjects();
        setSubjects(res.data);
      } catch {
        setError("Failed to load subjects");
      }
    };
    load();
  }, []);

  // ---------- submit ----------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!subjectId || !questionText.trim()) {
      setError("Subject and question required");
      return;
    }

    setStatus("loading");
    setError("");
    setResult(null);

    try {
      const res = await submitQuestion({
        subject_id: subjectId,
        question_text: questionText
      });

      const data = res.data;

      if (data.is_duplicate) {
        setStatus("duplicate");
      } else {
        setStatus("success");
      }

      setResult(data);

    } catch (err) {
      setStatus("error");
      setError(
        err.response?.data?.detail ||
        "AI mapping failed"
      );
    }
  };

const handleBulkUpload = async () => {
  if (!subjectId || !bulkFile) {
    setError("Select subject and file");
    return;
  }

  setProcessing(true);
  setBulkSummary(null);
  setProgressCurrent(0);
  setProgressTotal(0);

  const ws = new WebSocket("ws://localhost:8000/questions/upload-progress");

  ws.onopen = async () => {
    ws.send(JSON.stringify({
      subject_id: subjectId,
      dry_run: bulkDryRun
    }));

    const buffer = await bulkFile.arrayBuffer();
    const base64 = btoa(
      new Uint8Array(buffer)
        .reduce((d, b) => d + String.fromCharCode(b), "")
    );

    ws.send(base64);
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.done) {
      setBulkSummary(data.report);
      setProcessing(false);
      ws.close();
      return;
    }

    setProgressCurrent(data.current);
    setProgressTotal(data.total);
    setProgressQuestion(data.question || ""); 
  };

  ws.onerror = () => {
    setError("Upload failed");
    setProcessing(false);
  };
};


  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* ---------- LEFT — FORM ---------- */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          Create Question (AI Mapping)
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <select
            value={subjectId}
            onChange={e => setSubjectId(e.target.value)}
            className="w-full border p-2 rounded"
            required
          >
            <option value="">Select Subject</option>
            {subjects.map(s => (
              <option key={s._id} value={s._id}>
                {s.subject_name}
              </option>
            ))}
          </select>

          <textarea
            rows={6}
            placeholder="Paste the question here..."
            value={questionText}
            onChange={e => setQuestionText(e.target.value)}
            className="w-full border p-3 rounded"
            required
          />

          <button
            type="submit"
            disabled={status === "loading"}
            className={`w-full py-2 rounded text-white ${
              status === "loading"
                ? "bg-gray-400"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {status === "loading"
              ? "Gemini analyzing..."
              : "Submit Question"}
          </button>

        </form>

{/* ---------- BULK UPLOAD PANEL ---------- */}
<div className="mt-8 border rounded-xl p-5 bg-purple-50 space-y-4">

  <h3 className="font-semibold text-lg text-purple-800">
  Bulk Question Upload
  </h3>

<div>
  <label className="inline-flex items-center gap-3">
    <span className="bg-purple-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-purple-700">
      Choose Excel File
    </span>

    <input
      type="file"
      accept=".xlsx"
      className="hidden"
      onChange={e => setBulkFile(e.target.files[0])}
    />

    {bulkFile && (
      <span className="text-sm text-gray-600">
        {bulkFile.name}
      </span>
    )}
  </label>
</div>

  <label className="flex items-center gap-2 text-sm">
    <input
      type="checkbox"
      checked={bulkDryRun}
      onChange={e => setBulkDryRun(e.target.checked)}
    />
    Dry run — detect duplicates only
  </label>

  <button
  type="button"
  onClick={handleBulkUpload}
  disabled={processing || !bulkFile || !subjectId}
  className={`px-4 py-2 rounded text-white ${
    processing
      ? "bg-gray-400"
      : "bg-purple-600 hover:bg-purple-700"
  }`}
>
  {processing ? "Processing…" : "Upload Excel"}
</button>

  {processing && progressTotal > 0 && (
  <>
    <div className="w-full bg-gray-200 rounded h-3 mt-3">
      <div
        className="bg-purple-600 h-3 rounded transition-all"
        style={{
          width: `${(progressCurrent / progressTotal) * 100}%`
        }}
      />
    </div>

    <p className="text-sm mt-1">
      Processing {progressCurrent} / {progressTotal}
    </p>
    <p className="text-xs text-gray-600 italic mt-1">
      Current: {progressQuestion}
    </p>
  </>
)}

  {bulkSummary && (
    
  <div className="grid grid-cols-2 gap-3 text-sm">
    <Stat label="Total rows" v={bulkSummary.total}/>
    <Stat label="Added" v={bulkSummary.added}/>
    <Stat label="Local Duplicates" v={bulkSummary.dup_local}/>
    <Stat label="AI Duplicates" v={bulkSummary.dup_ai}/>
    <Stat label="Failed" v={bulkSummary.failed}/>
  </div>

  )}

</div>


      </div>

      {/* ---------- RIGHT — AI STATUS PANEL ---------- */}
      <div className="bg-white rounded-xl shadow p-6">

        {status === "idle" && (
          <p className="text-gray-500">
            AI status will appear here.
          </p>
        )}

        {status === "loading" && (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        )}

        {/* ---------- SUCCESS ---------- */}
        {status === "success" && result && (
          <div className="text-green-700">
            <h3 className="font-semibold mb-2">
              ✅ New Question Created
            </h3>
            <div className="bg-green-50 p-3 rounded text-sm">
              Saved successfully.
            </div>
          </div>
        )}

        {/* ---------- DUPLICATE ---------- */}
        {status === "duplicate" && result && (
        <div className="space-y-4">
            <div className="p-3 bg-yellow-100 text-yellow-800 rounded-lg border border-yellow-200 font-semibold">
            ⚠️ Semantic Duplicate Detected
            </div>
            <div className="text-sm text-gray-600">
            Our AI determined this question is already covered in:
            <div className="mt-2 p-3 bg-gray-50 rounded border">
                <strong>Unit {result.data?.matched_question?.unit_number}</strong>
                <p className="mt-1 italic line-clamp-3">"{result.data?.matched_question?.question_text}"</p>
            </div>
            </div>
        </div>
        )}

        {/* ---------- ERROR ---------- */}
        {status === "error" && (
          <div className="text-red-600">
            ❌ {error}
          </div>
        )}

      </div>

    </div>
  );
};

export default QuestionCreate;
