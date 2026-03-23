import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="bg-white">
      
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">
        
        {/* Left */}
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-gray-900">
            Study Smarter with{" "}
            <span className="text-blue-600">Examication</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 leading-relaxed">
            Prepare for exams using structured syllabus mapping, 
            topic-wise PYQs, and AI-generated answers — all organized 
            exactly the way your syllabus is defined.
          </p>

          <div className="mt-8 flex gap-4 flex-wrap">
            <Link
              to="/subjects"
              className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              Start Studying
            </Link>

            <Link
              to="/login"
              className="px-6 py-3 rounded-xl border border-gray-300 font-semibold hover:bg-gray-50 transition"
            >
              Contribute Questions
            </Link>
          </div>

          <div className="mt-6 text-sm text-gray-500">
            Topic-wise • Unit-wise • Duplicate-checked • AI-assisted
          </div>
        </div>

        {/* Right */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl p-8 shadow-inner">
          
          <div className="space-y-5">
            
            <Feature
              title="Syllabus-Mapped Questions"
              desc="Questions are automatically mapped to units and topics — no manual sorting."
            />

            <Feature
              title="Duplicate Detection"
              desc="Local + AI similarity checks prevent repeated questions."
            />

            <Feature
              title="Instant AI Answers"
              desc="Each question includes a generated structured answer."
            />

            <Feature
              title="Contributor Workflow"
              desc="Writers can submit questions with automatic validation."
            />

          </div>

        </div>

      </section>

      {/* Bottom trust strip */}
      <section className="border-t bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 py-8 grid md:grid-cols-3 gap-6 text-center">
          
          <Stat number="Unit-Wise" label="Structured Coverage" />
          <Stat number="Topic-Wise" label="Precise Navigation" />
          <Stat number="AI-Powered" label="Answer Generation" />

        </div>
      </section>

    </div>
  );
};

export default Home;



// ---------- Small Components ----------

const Feature = ({ title, desc }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border">
    <h3 className="font-semibold text-gray-800">{title}</h3>
    <p className="text-sm text-gray-600 mt-2">{desc}</p>
  </div>
);

const Stat = ({ number, label }) => (
  <div>
    <div className="text-2xl font-bold text-blue-600">{number}</div>
    <div className="text-sm text-gray-600 mt-1">{label}</div>
  </div>
);
