import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertOctagon, HeartPulse, ShieldAlert, Phone, Megaphone } from 'lucide-react';
import API_BASE_URL from '../config';

export default function EmergencyPage() {
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [recentEmergencies, setRecentEmergencies] = useState([]);

  useEffect(() => {
    fetchEmergencies();
  }, []);

  const fetchEmergencies = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/emergencies`);
      setRecentEmergencies(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const triggerEmergency = async (phrase) => {
    setActiveEmergency(phrase);
    
    // Play loud audio
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.volume = 1;
      utterance.rate = 0.9;
      utterance.pitch = 1.2;
      window.speechSynthesis.speak(utterance);
    }

    try {
      await axios.post(`${API_BASE_URL}/emergency`, { phrase });
      fetchEmergencies();
    } catch (e) {
      console.error("Emergency logging failed:", e);
    }

    // Auto dismiss active visual after 5 seconds
    setTimeout(() => {
      setActiveEmergency(null);
    }, 5000);
  };

  const emergencyOptions = [
    { id: 1, phrase: "I need a doctor immediately", label: "Need Doctor", icon: HeartPulse },
    { id: 2, phrase: "Please call an ambulance", label: "Ambulance", icon: AlertOctagon },
    { id: 3, phrase: "I am having chest pain", label: "Chest Pain", icon: ShieldAlert },
    { id: 4, phrase: "Please help me", label: "Help", icon: Megaphone },
    { id: 5, phrase: "Call the police", label: "Police", icon: Phone },
  ];

  return (
    <div className="flex-grow bg-white p-6 overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        {activeEmergency && (
          <div className="mb-8 bg-emergency text-white rounded-2xl p-8 flex items-center justify-between shadow-xl animate-pulse">
            <div>
              <h2 className="text-3xl font-bold mb-2">EMERGENCY ALERT BROADCASTING</h2>
              <p className="text-xl">"{activeEmergency}"</p>
            </div>
            <AlertOctagon className="w-16 h-16 opacity-80" />
          </div>
        )}

        <div className="text-center mb-10 mt-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Emergency Communication</h1>
          <p className="text-lg text-gray-600">Tap any button to instantly broadcast an emergency phrase loudly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {emergencyOptions.map(option => {
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                onClick={() => triggerEmergency(option.phrase)}
                className="card border-2 border-red-100 hover:border-emergency hover:bg-red-50 flex flex-col items-center justify-center p-8 transition-all duration-200 group"
              >
                <div className="w-16 h-16 rounded-full bg-red-100 text-emergency flex items-center justify-center mb-4 group-hover:bg-emergency group-hover:text-white transition-colors">
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{option.label}</h3>
              </button>
            )
          })}
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Emergency Events</h2>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            {recentEmergencies.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No recent emergency events logged.</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {recentEmergencies.map((event) => (
                  <li key={event.id} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-emergency">
                        <AlertOctagon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{event.phrase}</p>
                        <p className="text-sm text-gray-500">{new Date(event.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
