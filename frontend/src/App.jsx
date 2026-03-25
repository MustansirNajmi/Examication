import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

// Pages
import Login from "./pages/Login";
import WriterSignup from "./pages/WriterSignup";
import WriterRequests from "./pages/WriterRequests";
import Home from "./pages/Home";
import Bookmarks from "./pages/Bookmarks";
import Subjects from "./pages/Subjects";
// import Question from "./pages/Question";
import WriterDashboard from "./pages/WriterDashboard";
import SubjectCreate from "./pages/SubjectCreate";
import QuestionCreate from "./pages/QuestionCreate";
import SubjectManage from "./pages/SubjectManage";
import TopicQuestions from "./pages/TopicQuestions";
// import QuestionDetail from "./pages/QuestionDetail";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ---------- Public ---------- */}

          <Route path="/login" element={<Login />} />
          <Route path="/writer-signup" element={<WriterSignup />} />
          <Route path="/admin/writer-requests" element={<WriterRequests />} />


          {/* ---------- Protected App Shell ---------- */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/subjects" element={<Subjects />} />
            {/* <Route path="/subjects/:subjectId/topics/:topicId" element={<Question />}/> */}
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/subjects/:subjectId/topics/:topicId" element={<TopicQuestions />} />
            {/* <Route path="/subjects/:subjectId/topics/:topicId/questions/:questionId" element={<QuestionDetail />} /> */}

            {/* ---------- Writer Only ---------- */}
            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute allowedRoles={["writer", "admin"]} />}>

                <Route path="/dashboard" element={<WriterDashboard />} />
                <Route path="/subjects/create" element={<SubjectCreate />} />
                <Route path="/questions/create" element={<QuestionCreate />} />
                <Route path="/subjects/manage" element={<SubjectManage />} />
                <Route path="/subjects/manage/:subjectId" element={<SubjectManage />} />

              </Route>

              {/* ---------- Admin Only ---------- */}
              <Route element={<RoleRoute allowedRoles={["admin"]} />}>
                {/* <Route path="/admin/writer-requests" element={<WriterRequests />} /> */}
              </Route>
            </Route>
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
