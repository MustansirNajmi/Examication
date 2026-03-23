added following routes in app.jsx:
'''<Route
  path="/subjects/:subjectId/topics/:topicId"
  element={<TopicQuestions />}
/>
<Route
  path="/subjects/:subjectId/topics/:topicId/questions/:questionId"
  element={<QuestionDetail />}
/>'''

