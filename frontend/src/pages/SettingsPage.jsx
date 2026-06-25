import { Settings2, Volume2, Type, Globe } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="flex-grow bg-gray-50 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto mt-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
          <Settings2 className="w-8 h-8 text-primary" /> Settings
        </h1>
        
        <div className="grid gap-6">
          {/* Accessibility Settings */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Type className="w-5 h-5 text-gray-500" /> Accessibility
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Display Text Size</label>
                <select className="w-full sm:w-64 border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-primary focus:border-primary outline-none">
                  <option>Large (Default)</option>
                  <option>Extra Large</option>
                  <option>Standard</option>
                </select>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="font-medium text-gray-900">High Contrast Mode</h4>
                  <p className="text-sm text-gray-500">Increase contrast for better readability</p>
                </div>
                <div className="relative inline-block w-12 h-6 rounded-full bg-gray-200">
                   <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-all"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Speech Settings */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-gray-500" /> Speech Synthesis
            </h2>
            <div className="space-y-6">
              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="font-medium text-gray-900">Enable Auto-Speak</h4>
                  <p className="text-sm text-gray-500">Automatically play translated sign language</p>
                </div>
                <div className="relative inline-block w-12 h-6 rounded-full bg-primary">
                   <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white transition-all"></div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Voice Rate</label>
                <input type="range" className="w-full accent-primary" min="0.5" max="2" step="0.1" defaultValue="1" />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Slow</span>
                  <span>Normal</span>
                  <span>Fast</span>
                </div>
              </div>
            </div>
          </div>

          {/* Language Settings */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Globe className="w-5 h-5 text-gray-500" /> Language Preferences
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sign Language Version</label>
                <select className="w-full sm:w-64 border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-primary focus:border-primary outline-none">
                  <option>American Sign Language (ASL)</option>
                  <option>British Sign Language (BSL)</option>
                  <option>Indian Sign Language (ISL)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Spoken Language Output</label>
                <select className="w-full sm:w-64 border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-primary focus:border-primary outline-none">
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>Spanish</option>
                  <option>French</option>
                </select>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
