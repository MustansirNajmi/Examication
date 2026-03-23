import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, Upload, FilePlus, ListChecks } from "lucide-react";

export default function WriterDashboard() {
  const actions = [
    {
      title: "Browse Subjects",
      desc: "Read existing subjects, units, topics and mapped questions.",
      icon: BookOpen,
      to: "/subjects",
    },
    {
      title: "Add New Subject",
      desc: "Create a full subject with units and topics structure.",
      icon: Upload,
      to: "/subjects/create",
    },
    {
      title: "Add Question",
      desc: "Submit a new question for an existing subject/topic.",
      icon: FilePlus,
      to: "/questions/create",
    },
    {
      title: "Review Questions",
      desc: "View and verify questions you already submitted.",
      icon: ListChecks,
      to: "/subjects",
    },
  ];

  return (
    <div className="p-6 md:p-10">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-10"
      >
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Writer Control Panel
        </h1>
        <p className="mt-3 text-gray-600 max-w-2xl">
          You are responsible for building and improving the exam knowledge base.
          Add structured subjects, attach questions to topics, and keep the
          content clean and accurate. Bad data poisons the system — be precise.
        </p>
      </motion.div>

      {/* Action Cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="group"
            >
              <Link
                to={item.to}
                className="block h-full rounded-2xl border bg-white p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl border group-hover:scale-110 transition">
                    <Icon className="w-6 h-6" />
                  </div>
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {item.desc}
                </p>

                <div className="mt-6 text-sm font-medium underline underline-offset-4">
                  Open
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Discipline Note */}
      <div className="mt-12 rounded-2xl border bg-gray-50 p-6 text-sm text-gray-700">
        Content discipline rules:
        <ul className="list-disc ml-5 mt-2 space-y-1">
          <li>Never create duplicate subjects.</li>
          <li>Topics must match syllabus wording.</li>
          <li>Questions must be exam‑quality, not guesses.</li>
          <li>Attach every question to the correct topic.</li>
        </ul>
      </div>
    </div>
  );
}
