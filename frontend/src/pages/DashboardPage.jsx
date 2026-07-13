import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, ShieldAlert, FileText, CheckCircle } from 'lucide-react';
import API_BASE_URL from '../config';

export default function DashboardPage() {
  const [history, setHistory] = useState([]);
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [histRes, emergRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/history`),
        axios.get(`${API_BASE_URL}/emergencies`)
      ]);
      setHistory(histRes.data);
      setEmergencies(emergRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  const avgConfidence = history.length > 0 
    ? Math.round((history.reduce((acc, curr) => acc + curr.confidence_score, 0) / history.length) * 100) 
    : 0;

  return (
    <div className="flex-grow bg-gray-50 p-6 overflow-y-auto">
      <div className="max-w-7xl mx-auto mt-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard Overview</h1>
        
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">Total Translations</h3>
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-primary">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{history.length}</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">Emergency Events</h3>
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-emergency">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{emergencies.length}</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">Avg Match Score</h3>
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{avgConfidence}%</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">System Status</h3>
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-accent">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-green-600">Online</p>
          </div>
        </div>

        {/* Translation History */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Translation History</h2>
            <button onClick={fetchData} className="text-sm text-primary font-medium hover:text-blue-700">Refresh</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm">
                  <th className="px-6 py-4 font-medium">Time</th>
                  <th className="px-6 py-4 font-medium">Input Type</th>
                  <th className="px-6 py-4 font-medium">Output Text</th>
                  <th className="px-6 py-4 font-medium">Confidence Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No translation history found.</td>
                  </tr>
                ) : (
                  history.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                          log.input_type === 'sign' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {log.input_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-900 font-medium">
                        {log.output_text}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full" style={{ width: `${log.confidence_score * 100}%` }}></div>
                          </div>
                          <span className="text-sm text-gray-600">{Math.round(log.confidence_score * 100)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
