import { Link } from 'react-router-dom';
import { Shield, Users, BookOpen } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-primary-600 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Don&#39;t Buy It If You Can Borrow It!
          </h1>
          <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            A peer-to-peer borrowing and renting marketplace for LPU students.
            Share campus resources and reduce unnecessary purchases.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="px-8 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-primary-50 transition">
              Get Started
            </Link>
            <Link to="/marketplace" className="px-8 py-3 border border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition">
              Browse Listings
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-12 text-center">
            How ShareKaro Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mb-4">
                <Users size={24} />
              </div>
              <h3 className="text-lg font-bold mb-2">Student Verification</h3>
              <p className="text-gray-600 text-sm">
                Verify your LPU student ID and email to access the marketplace.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mb-4">
                <BookOpen size={24} />
              </div>
              <h3 className="text-lg font-bold mb-2">List &amp; Borrow</h3>
              <p className="text-gray-600 text-sm">
                List items you own or browse items other students are offering.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mb-4">
                <Shield size={24} />
              </div>
              <h3 className="text-lg font-bold mb-2">Secure Transactions</h3>
              <p className="text-gray-600 text-sm">
                Handover confirmation, return tracking, and reviews for every transaction.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Categories
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              'Books & Notes',
              'Electronics',
              'Tools & Equipment',
              'Sports Equipment',
              'Photography',
              'Travel Items',
            ].map((cat) => (
              <div key={cat} className="p-4 rounded-lg border border-gray-200 bg-white hover:shadow-sm cursor-pointer transition">
                <span className="text-gray-700 font-medium">{cat}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-primary-600 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to start sharing?</h2>
        <p className="text-primary-100 mb-8">
          Join hundreds of LPU students saving money by borrowing instead of buying.
        </p>
        <Link to="/register" className="px-8 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-primary-50 transition inline-block">
          Sign Up Free
        </Link>
      </section>
    </div>
  );
}