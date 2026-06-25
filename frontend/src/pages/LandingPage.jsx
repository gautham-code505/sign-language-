import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Globe2, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col flex-grow bg-white">
      {/* Hero Section */}
      <section className="relative px-6 py-24 md:py-32 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-6">
          Breaking Barriers with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">AI</span>
        </h1>
        <p className="mt-4 text-xl text-gray-600 max-w-3xl mb-10">
          SignalBridge AI is an accessibility platform that helps deaf and hard-of-hearing individuals communicate seamlessly in hospitals, schools, and public spaces using real-time translation.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/translator" className="btn-primary flex justify-center items-center gap-2 text-lg px-8 py-4">
            Start Translating <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/emergency" className="bg-red-50 text-emergency border border-red-200 font-medium py-4 px-8 rounded-lg hover:bg-red-100 transition duration-200 text-center">
            Emergency Mode
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50 border-t border-gray-100 flex-grow">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Why SignalBridge?</h2>
            <p className="mt-4 text-lg text-gray-600">Built for seamless communication in critical environments.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card text-center hover:-translate-y-1 transition-transform duration-300">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary">
                <Zap className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Real-time Translation</h3>
              <p className="text-gray-600">Advanced AI instantly converts sign language to speech and speech to large readable text.</p>
            </div>
            <div className="card text-center hover:-translate-y-1 transition-transform duration-300">
              <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emergency">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Emergency Mode</h3>
              <p className="text-gray-600">Quickly broadcast critical phrases like "Need Doctor" with prominent visual and audio alerts.</p>
            </div>
            <div className="card text-center hover:-translate-y-1 transition-transform duration-300">
              <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-accent">
                <Globe2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Universal Access</h3>
              <p className="text-gray-600">Designed for hospitals, banks, and public offices where sign language interpreters are unavailable.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
