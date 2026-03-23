import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import {
  addUnit,
  deleteUnit,
  addTopic,
  deleteTopic,
  deleteSubject,
  updateUnit,
  updateTopic,
  reorderUnits
} from "../services/writer";

export default function SubjectManage() {
  const { subjectId } = useParams();
  const [subject, setSubject] = useState(null);
  const [newUnitTitle, setNewUnitTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await api.get(`/subjects/${subjectId}`);
    setSubject(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [subjectId]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!subject) return <div className="p-6">Not found</div>;

  // ---------- ADD UNIT ----------
  const handleAddUnit = async () => {
    if (!newUnitTitle.trim()) return;

    const res = await addUnit(subjectId, {
      unit_number: subject.units.length + 1,
      unit_title: newUnitTitle
    });

    const createdUnit = res.data;

      setSubject(prev => ({
    ...prev,
    units: [...prev.units, createdUnit]
    }));

    setNewUnitTitle("");
// load();
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl font-bold">
        Manage: {subject.subject_name}
      </h1>

      {/* ---------- ADD UNIT ---------- */}
      <div className="flex gap-2">
        <input
          value={newUnitTitle}
          onChange={e => setNewUnitTitle(e.target.value)}
          placeholder="New unit title"
          className="border p-2 rounded"
        />
        <button
          onClick={handleAddUnit}
          className="bg-blue-600 text-white px-4 rounded"
        >
          Add Unit
        </button>
      </div>

      {/* ---------- UNITS ---------- */}
      {subject.units.map((unit, i) => (
        <UnitBlock
          key={unit._id}
          subjectId={subjectId}
          unit={unit}
          setSubject={setSubject}
          index={i}
          total={subject.units.length}
        />
      ))}

      {/* ---------- DELETE SUBJECT ---------- */}
      <button
        onClick={async () => {
          if (!confirm("Delete subject permanently?")) return;
          await deleteSubject(subjectId);
          window.location.href = "/subjects";
        }}
        className="bg-red-600 text-white px-4 py-2 rounded"
      >
        Delete Subject
      </button>

    </div>
  );
}

// ---------- UNIT BLOCK ----------
function UnitBlock({ subjectId, unit, setSubject, index, total }) {
  const [topicName, setTopicName] = useState("");
  const [editingUnit, setEditingUnit] = useState(false);
  const [unitTitleDraft, setUnitTitleDraft] = useState(unit.unit_title);

  
  // ---------- SAVE UNIT TITLE ----------
  const saveUnitTitle = async () => {
    await updateUnit(subjectId, unit._id, {
      unit_title: unitTitleDraft
    });

    setSubject(prev => ({
      ...prev,
      units: prev.units.map(u =>
        u._id === unit._id ? { ...u, unit_title: unitTitleDraft } : u
      )
    }));

    setEditingUnit(false);
  };

  // ---------- REORDER ----------
  const move = async (dir) => {
    setSubject(prev => {
      const arr = [...prev.units];
      const newIndex = index + dir;
      if (newIndex < 0 || newIndex >= arr.length) return prev;

      [arr[index], arr[newIndex]] = [arr[newIndex], arr[index]];

      reorderUnits(subjectId, arr.map(u => u._id));

      return { ...prev, units: arr };
    });
  };

  return (
    <div className="border rounded p-4 space-y-3">

      <div className="flex justify-between items-center">
        
        

        <div className="flex gap-2 items-center">

          <strong>Unit {unit.unit_number}</strong>

          {editingUnit ? (
            <input
              value={unitTitleDraft}
              onChange={e => setUnitTitleDraft(e.target.value)}
              className="border px-2 py-1 text-sm"
            />
          ) : (
            <span>{unit.unit_title}</span>
          )}

          {editingUnit ? (
            <button onClick={saveUnitTitle} className="text-green-600 text-sm">
              Save
            </button>
          ) : (
            <button onClick={() => setEditingUnit(true)} className="text-blue-600 text-sm">
              Edit
            </button>
          )}

        </div>

        <div className="flex gap-2">

          <button disabled={index === 0} onClick={() => move(-1)}>↑</button>
          <button disabled={index === total-1} onClick={() => move(1)}>↓</button>

        <button
          onClick={async () => {
            await deleteUnit(subjectId, unit._id);
              setSubject(prev => ({
              ...prev,
              units: prev.units.filter(u => u._id !== unit._id)
              }));
          }}
          className="text-red-600 text-sm"
        >
          Delete Unit
        </button>
      </div>
    </div>

      {/* TOPICS */}
      {unit.topics.map(t => (

          <TopicRow
          key={t._id}
          subjectId={subjectId}
          unitId={unit._id}
          topic={t}
          setSubject={setSubject}
          />
        // <div key={t._id} className="flex justify-between text-sm">
        //   <span>{t.name}</span>
        //   <button
        //     onClick={async () => {
        //       await deleteTopic(subjectId, unit._id, t._id);
        //         setSubject(prev => ({
        //         ...prev,
        //         units: prev.units.map(u =>
        //           u._id === unit._id
        //             ? { ...u, topics: u.topics.filter(tp => tp._id !== t._id) }
        //             : u
        //         )
        //         }));
        //     }}
        //     className="text-red-500"
        //   >
        //     ✕
        //   </button>
        // </div>
      ))}

      {/* ADD TOPIC */}
      <div className="flex gap-2">
        <input
          value={topicName}
          onChange={e => setTopicName(e.target.value)}
          placeholder="New topic"
          className="border p-1 rounded text-sm"
        />
        <button
          onClick={async () => {
            if (!topicName.trim()) return;
            const res = await addTopic(subjectId, unit._id, { name: topicName });
            const newTopic = res.data;
            
            setSubject(prev => ({
            ...prev,
            units: prev.units.map(u =>
              u._id === unit._id
                ? { ...u, topics: [...u.topics, newTopic] }
                : u
            )
            }));
            setTopicName("");
          }}
          className="text-blue-600 text-sm"
        >
          Add
        </button>
      </div>

    </div>
  );
}

function TopicRow({ subjectId, unitId, topic, setSubject }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(topic.name);

  const save = async () => {
    await updateTopic(subjectId, unitId, topic._id, { name: draft });

    setSubject(prev => ({
      ...prev,
      units: prev.units.map(u =>
        u._id === unitId
          ? {
              ...u,
              topics: u.topics.map(t =>
                t._id === topic._id ? { ...t, name: draft } : t
              )
            }
          : u
      )
    }));

    setEditing(false);
  };

  return (
    <div className="flex justify-between text-sm items-center">

      {editing ? (
        <input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          className="border px-2 py-1"
        />
      ) : (
        <span>{topic.name}</span>
      )}

      <div className="flex gap-2">
        {editing ? (
          <button onClick={save} className="text-green-600">Save</button>
        ) : (
          <button onClick={() => setEditing(true)} className="text-blue-600">Edit</button>
        )}

        <button
          onClick={async () => {
            await deleteTopic(subjectId, unitId, topic._id);

            setSubject(prev => ({
              ...prev,
              units: prev.units.map(u =>
                u._id === unitId
                  ? { ...u, topics: u.topics.filter(t => t._id !== topic._id) }
                  : u
              )
            }));
          }}
          className="text-red-500"
        >
          ✕
        </button>
      </div>

    </div>
  );
}
