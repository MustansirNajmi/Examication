import { useState } from "react";
import { createSubject, parseSyllabusAI } from "../services/subjects";
import { useNavigate } from "react-router-dom";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableTopic({ topic, unitId, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition
  } = useSortable({ id: topic.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex gap-2 items-center"
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        type="button"
        className="cursor-grab text-gray-400"
      >
        ☰
      </button>

      {children}
    </div>
  );
}

const SubjectCreate = () => {
  const navigate = useNavigate();  // ---this line is replaced here
  const [rawSyllabus, setRawSyllabus] = useState("");
  const [parsing, setParsing] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [mode, setMode] = useState("manual");

  const [units, setUnits] = useState([
    { id: crypto.randomUUID(), unit_number: 1, unit_title: "", topics: [] }
  ]);

  // --------------Handle AI parse--------
  const handleAIParse = async () => {
    if (!subjectName.trim()) {
      alert("Enter subject name first");
      return;
    }

    if (!rawSyllabus.trim()) {
      alert("Paste syllabus text first");
      return;
    }

    try {
      setParsing(true);

      const res = await parseSyllabusAI({
        subject_name: subjectName,
        raw_text: rawSyllabus
      });

      const parsedUnits = res.data.units.map((u, index) => ({
        id: crypto.randomUUID(),
        unit_number: u.unit_number,
        unit_title: u.unit_title,
        topics: u.topics.map((t, i) => ({
          id: crypto.randomUUID(),
          name: t.name
        }))
      }));

      setUnits(parsedUnits);
      document.getElementById("units-section")?.scrollIntoView({
        behavior: "smooth"
      });

    } catch (err) {
      console.error(err);
      alert("AI parsing failed");
    } finally {
      setParsing(false);
    }
  };

  // --------handle mode change---------
  const handleModeChange = (newMode) => {
    if (newMode === mode) return;

    if (units.length > 1 || units[0].unit_title || units[0].topics.length > 0) {
      const confirmSwitch = window.confirm(
        "Switching mode may overwrite current units. Continue?"
      );
      if (!confirmSwitch) return;
    }

    setMode(newMode);

    if (newMode === "manual") {
      setRawSyllabus("");
    }
  };

  // -------handleDragEnd-------
  const handleTopicDragEnd = (event, unitId) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setUnits(prev =>
      prev.map(unit => {
        if (unit.id !== unitId) return unit;

        const oldIndex = unit.topics.findIndex(t => t.id === active.id);
        const newIndex = unit.topics.findIndex(t => t.id === over.id);

        return {
          ...unit,
          topics: arrayMove(unit.topics, oldIndex, newIndex)
        };
      })
    );
  };

  // ---------- UNIT OPS ----------
  const addUnit = () => {
    setUnits(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        unit_number: prev.length + 1,
        unit_title: "",
        topics: []
      }
    ]);
  };

  const removeUnit = (id) => {
    const filtered = units.filter(u => u.id !== id);

    // re-number after delete
    const renumbered = filtered.map((u, i) => ({
      ...u,
      unit_number: i + 1
    }));

    setUnits(renumbered);
  };

  const updateUnitTitle = (id, value) => {
    setUnits(prev =>
      prev.map(u =>
        u.id === id ? { ...u, unit_title: value } : u
      )
    );
  };

  // ---------- TOPIC OPS ----------
  const addTopic = (unitId) => {
    setUnits(prev =>
      prev.map(u =>
        u.id === unitId
          ? {
            ...u,
            topics: [
              ...u.topics,
              { id: crypto.randomUUID(), name: "" }
            ]
          }
          : u
      )
    );
  };

  const removeTopic = (unitId, topicId) => {
    setUnits(prev =>
      prev.map(u =>
        u.id === unitId
          ? {
            ...u,
            topics: u.topics.filter(t => t.id !== topicId)
          }
          : u
      )
    );
  };

  const updateTopic = (unitId, topicId, value) => {
    setUnits(prev =>
      prev.map(u =>
        u.id === unitId
          ? {
            ...u,
            topics: u.topics.map(t =>
              t.id === topicId ? { ...t, name: value } : t
            )
          }
          : u
      )
    );
  };

  // ---------- VALIDATION ----------
  const validate = () => {
    if (!subjectName.trim()) {
      alert("Subject name required");
      return false;
    }

    for (const u of units) {
      if (!u.unit_title.trim()) {
        alert(`Unit ${u.unit_number} needs title`);
        return false;
      }

      if (u.topics.length === 0) {
        alert(`Unit ${u.unit_number} must have at least 1 topic`);
        return false;
      }

      if (u.topics.some(t => !t.name.trim())) {
        alert(`Empty topic name in Unit ${u.unit_number}`);
        return false;
      }
    }

    return true;
  };

  // ---------- SAVE ----------
  const handleSave = async () => {
    if (!validate()) return;

    const payload = {
      subject_name: subjectName,
      units: units.map(u => ({
        unit_number: u.unit_number,
        unit_title: u.unit_title,
        topics: u.topics.map(t => ({ name: t.name }))
      }))
    };

    try {
      await createSubject(payload);

      alert("Subject created successfully");

      // reset form (optional but clean)
      setSubjectName("");
      setUnits([
        { id: crypto.randomUUID(), unit_number: 1, unit_title: "", topics: [] }
      ]);

      // go to subjects list or dashboard
      navigate("/subjects");

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.detail ||
        "Failed to create subject"
      );
    }
  };


  // ---------- UI ----------

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">

      <h1 className="text-2xl font-bold">
        Create Subject
      </h1>

      {/* SUBJECT */}
      <input
        placeholder="Subject Name"
        value={subjectName}
        onChange={e => setSubjectName(e.target.value)}
        className="w-full border p-3 rounded"
      />

      {/* toggle for AI/manual */}
      <div className="flex gap-4 items-center">
        <span className="font-medium">Mode:</span>

        <button
          type="button"
          onClick={() => handleModeChange("manual")}
          className={`px-4 py-2 rounded ${mode === "manual"
              ? "bg-blue-600 text-white"
              : "bg-gray-200"
            }`}
        >
          Manual
        </button>

        <button
          type="button"
          onClick={() => handleModeChange("ai")}
          className={`px-4 py-2 rounded ${mode === "ai"
              ? "bg-purple-600 text-white"
              : "bg-gray-200"
            }`}
        >
          AI Assist
        </button>
      </div>


      {/* text area for input raw syllbus */}
      {mode === "ai" && (
        <div className="space-y-2">
          <label className="font-medium">
            Paste Raw Syllabus Text
          </label>

          <textarea
            rows={6}
            value={rawSyllabus}
            onChange={e => setRawSyllabus(e.target.value)}
            className="w-full border p-3 rounded"
            placeholder="Paste syllabus text here..."
          />

          <button
            onClick={handleAIParse}
            disabled={parsing}
            className="bg-purple-600 text-white px-4 py-2 rounded flex items-center gap-2"
          >
            {parsing && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            )}
            {parsing ? "Parsing..." : "Parse with AI"}
          </button>
        </div>
      )}


      {/* UNITS */}
      <div id="units-section" className="space-y-4">

        {units.map(unit => (
          <div
            key={unit.id}
            className="border rounded-lg p-4 space-y-3 bg-gray-50 "
          >

            <div className="flex justify-between items-center">
              <h2 className="font-semibold">
                Unit {unit.unit_number}
              </h2>

              {units.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeUnit(unit.id)}
                  className="text-red-600 text-sm"
                >
                  Delete Unit
                </button>
              )}
            </div>

            <input
              placeholder="Unit Title"
              value={unit.unit_title}
              onChange={e =>
                updateUnitTitle(unit.id, e.target.value)
              }
              className="w-full border p-2 rounded"
            />

            {/* TOPICS */}
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={(event) => handleTopicDragEnd(event, unit.id)}
            >
              <SortableContext
                items={unit.topics.map(t => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {unit.topics.map(topic => (
                    <SortableTopic
                      key={topic.id}
                      topic={topic}
                      unitId={unit.id}
                    >
                      <input
                        placeholder="Topic Name"
                        value={topic.name}
                        onChange={e =>
                          updateTopic(unit.id, topic.id, e.target.value)
                        }
                        className="flex-1 border p-2 rounded"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeTopic(unit.id, topic.id)
                        }
                        className="text-red-600"
                      >
                        ✕
                      </button>
                    </SortableTopic>
                  ))}

                  <button
                    type="button"
                    onClick={() => addTopic(unit.id)}
                    className="text-blue-600 text-sm"
                  >
                    + Add Topic
                  </button>
                </div>
              </SortableContext>
            </DndContext>
          </div>
        ))}
      </div>

      {/* ADD UNIT */}
      <button
        onClick={addUnit}
        className="bg-gray-200 px-4 py-2 rounded"
      >
        + Add Unit
      </button>

      {/* SAVE */}
      <button
        onClick={handleSave}
        className="bg-blue-600 text-white px-6 py-3 rounded font-semibold"
      >
        Save Subject
      </button>

    </div>
  );
};

export default SubjectCreate;
