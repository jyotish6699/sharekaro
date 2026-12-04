import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, MapPin, Shield, Sparkles, Users } from 'lucide-react';

// Real LPU campus photos via Wikimedia Commons (public domain / CC)
const LPU_HERO_IMG =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Lovely_Professional_University%2C_Phagwara.jpg/1280px-Lovely_Professional_University%2C_Phagwara.jpg';

const LPU_BOTTOM_IMG =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/LPU_Phagwara_Amphitheatre.jpg/1280px-LPU_Phagwara_Amphitheatre.jpg';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden text-white">
        {/* Real LPU campus photo as background */}
        <img
          src={LPU_HERO_IMG}
          alt="LPU campus"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => {
            // fallback gradient if image fails to load
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Dark overlay so text is readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/50 to-black/70" />

        <div className="relative z-10 max-w-4xl mx-auto text-center pt-24 sm:pt-32 pb-24 sm:pb-36 px-4">
          {/* LPU badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm px-4 py-2 text-sm font-semibold mb-6 shadow">
            <Sparkles size={16} className="text-yellow-300" />
            <span>Built for the <span className="text-yellow-300 font-bold">LPU</span> campus community</span>
          </div>

          {/* Logo / wordmark */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="text-5xl sm:text-6xl drop-shadow-lg">🎓</span>
            <div className="text-left">
              <span className="block text-xs font-bold tracking-widest text-yellow-300 uppercase drop-shadow">
                Lovely Professional University
              </span>
              <span className="block text-3xl sm:text-4xl font-black tracking-tight leading-none drop-shadow-lg">
                ShareKaro
              </span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-5 drop-shadow-lg">
            Borrow more. Buy less.
          </h1>
          <p className="text-lg md:text-xl text-white/85 mb-9 max-w-2xl mx-auto leading-relaxed">
            The student-to-student marketplace for borrowing, renting, and sharing useful things across LPU campus.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <Link
              to="/register"
              className="px-7 py-3.5 bg-yellow-400 text-gray-900 font-bold rounded-xl shadow-lg hover:bg-yellow-300 hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
            >
              Join ShareKaro <ArrowRight size={18} />
            </Link>
            <Link
              to="/marketplace"
              className="px-7 py-3.5 border-2 border-white/40 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/10 transition"
            >
              Browse Listings
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-white/80">
            <span className="flex items-center gap-2"><Shield size={15} /> Verified LPU students only</span>
            <span className="flex items-center gap-2"><MapPin size={15} /> Easy on-campus handover</span>
            <span className="flex items-center gap-2"><Users size={15} /> Growing campus community</span>
          </div>
        </div>
      </section>

      {/* ── Stats strip ─────────────────────────────────────── */}
      <section className="bg-primary-700 text-white py-6 px-4">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-10 text-center">
          {[
            { n: '500+', label: 'Active Students' },
            { n: '1,200+', label: 'Items Shared' },
            { n: '₹2L+', label: 'Saved by Borrowing' },
          ].map(({ n, label }) => (
            <div key={label}>
              <div className="text-2xl font-black text-yellow-400">{n}</div>
              <div className="text-xs text-white/70 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────── */}
      <section className="py-20 px-4 bg-primary-50">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-600 mb-2">Simple sharing</p>
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Everything you need, within reach
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Users size={24} />,
                title: 'Student Verification',
                desc: 'Register with your @lpu.edu.in email and 8-digit registration ID to access the marketplace.',
              },
              {
                icon: <BookOpen size={24} />,
                title: 'List & Borrow',
                desc: 'List items you own or browse what other LPU students are offering right now.',
              },
              {
                icon: <Shield size={24} />,
                title: 'Ratings & Reviews',
                desc: 'Every completed exchange leaves a star rating — so you always know who you\'re dealing with.',
              },
            ].map(({ icon, title, desc }) => (
              <div
                key={title}
                className="bg-white p-7 rounded-2xl border border-primary-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition"
              >
                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center mb-4">
                  {icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{title}</h3>
                <p className="text-gray-600 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-600 mb-2">
            Explore campus finds
          </p>
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Browse by category</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              'Books & Notes',
              'Electronics',
              'Tools & Equipment',
              'Sports Equipment',
              'Photography',
              'Travel Items',
            ].map((cat) => (
              <Link
                key={cat}
                to="/marketplace"
                className="group p-5 rounded-xl border border-gray-200 bg-white hover:shadow-md hover:border-primary-500 hover:bg-primary-50 transition flex items-center justify-between"
              >
                <span className="text-gray-700 font-medium group-hover:text-primary-700">{cat}</span>
                <ArrowRight
                  size={18}
                  className="text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA with second campus photo ────────────────────── */}
      <section className="relative isolate overflow-hidden text-white py-20 px-4 text-center">
        <img
          src={LPU_BOTTOM_IMG}
          alt="LPU campus amphitheatre"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10">
          <div className="text-5xl mb-4 drop-shadow">🏫</div>
          <h2 className="text-3xl font-bold mb-4 drop-shadow-lg">
            Ready to start sharing on campus?
          </h2>
          <p className="text-white/80 mb-8 max-w-md mx-auto">
            Join hundreds of LPU students saving money by borrowing instead of buying.
          </p>
          <Link
            to="/register"
            className="px-8 py-3 bg-yellow-400 text-gray-900 font-bold rounded-xl hover:bg-yellow-300 transition inline-block shadow-lg"
          >
            Sign Up Free — LPU Students Only
          </Link>
        </div>
      </section>

    </div>
  );
}
