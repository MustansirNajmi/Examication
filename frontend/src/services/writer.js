import api from "./api";

/* ---------- SUBJECT ---------- */
export const deleteSubject = (subjectId) =>
  api.delete(`/subjects/${subjectId}`);

/* ---------- UNIT ---------- */
export const addUnit = (subjectId, data) =>
  api.post(`/subjects/${subjectId}/units`, data);

export const deleteUnit = (subjectId, unitId) =>
  api.delete(`/subjects/${subjectId}/units/${unitId}`);


/* ---------- TOPIC ---------- */
export const addTopic = (subjectId, unitId, data) =>
  api.post(`/subjects/${subjectId}/units/${unitId}/topics`, data);

export const deleteTopic = (subjectId, unitId, topicId) =>
  api.delete(`/subjects/${subjectId}/units/${unitId}/topics/${topicId}`);

export const deleteQuestion = (questionId) =>
  api.delete(`/questions/${questionId}`);

/* ---------- UPDATE ---------- */
export const updateUnit = (subjectId, unitId, data) =>
  api.patch(`/subjects/${subjectId}/units/${unitId}`, data);

export const updateTopic = (subjectId, unitId, topicId, data) =>
  api.patch(`/subjects/${subjectId}/units/${unitId}/topics/${topicId}`, data);


/* ---------- REORDER ---------- */
export const reorderUnits = (subjectId, orderedIds) =>
  api.patch(`/subjects/${subjectId}/units/reorder`, {
    ordered_unit_ids: orderedIds
  });


// ---------- BULK QUESTION UPLOAD ----------
// export const bulkUploadQuestions = (
//   subjectId,
//   file,
//   dryRun = false,
//   onProgress
// ) => {
//   const form = new FormData();
//   form.append("subject_id", subjectId);
//   form.append("file", file);
//   form.append("dry_run", dryRun);

//   return api.post("/questions/bulk-upload", form, {
//     headers: { "Content-Type": "multipart/form-data" },
//     onUploadProgress: (evt) => {
//       if (!evt.total) return;
//       const percent = Math.round((evt.loaded * 100) / evt.total);
//       onProgress?.(percent);
//     }
//   });
// };



