import { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { Mic, Video, Volume2, History } from 'lucide-react';
import API_BASE_URL from '../config';

export default function TranslatorPage() {
  const webcamRef = useRef(null);
  const [translatedText, setTranslatedText] = useState("Waiting for gesture...");
  const [confidence, setConfidence] = useState(0);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hearingText, setHearingText] = useState("");

  const captureAndPredict = async () => {
    if (webcamRef.current && isTranslating) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        try {
          const res = await axios.post(`${API_BASE_URL}/predict-sign`, { image: imageSrc });
          if (res.data) {
            setTranslatedText(res.data.text);
            setConfidence(res.data.confidence);
            speakText(res.data.text);
          }
        } catch (error) {
          console.error("Prediction error:", error);
        }
      }
    }
  };

  useEffect(() => {
    let interval;
    if (isTranslating) {
      interval = setInterval(captureAndPredict, 3000); // 3 seconds for demo
    }
    return () => clearInterval(interval);
  }, [isTranslating]);

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListen = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    
    if (!isListening) {
      setIsListening(true);
      recognition.start();
      recognition.onresult = async (event) => {
        const text = event.results[0][0].transcript;
        setHearingText(text);
        setIsListening(false);
        // Log to backend
        try {
          await axios.post(`${API_BASE_URL}/speech-to-text`, { audio: text });
        } catch(e) {}
      };
      recognition.onerror = () => {
        setIsListening(false);
      }
      recognition.onend = () => {
        setIsListening(false);
      }
    } else {
      setIsListening(false);
      recognition.stop();
    }
  };

  return (
    <div className="flex-grow p-6 bg-gray-50 h-[calc(100vh-64px)] overflow-hidden">
      <div className="max-w-7xl mx-auto h-full grid md:grid-cols-2 gap-6">
        {/* Left Side: Camera */}
        <div className="flex flex-col bg-black rounded-3xl overflow-hidden relative shadow-lg h-full">
          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur text-white px-3 py-1 rounded-full text-sm z-10 flex items-center gap-2">
            <Video className="w-4 h-4 text-primary" /> Sign Language Detection
          </div>
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-6 left-0 right-0 flex justify-center">
            <button 
              onClick={() => setIsTranslating(!isTranslating)}
              className={`px-8 py-3 rounded-full font-semibold shadow-lg transition duration-200 ${isTranslating ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-primary hover:bg-blue-600 text-white'}`}
            >
              {isTranslating ? 'Stop Translating' : 'Start Camera'}
            </button>
          </div>
        </div>

        {/* Right Side: Output */}
        <div className="flex flex-col gap-6 h-full overflow-y-auto pb-4">
          {/* Sign to Text Output */}
          <div className="card flex-1 flex flex-col relative border-primary/20 bg-white min-h-[300px]">
            <h3 className="text-gray-500 font-medium mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span> Deaf Person Signing
            </h3>
            <div className="flex-grow flex items-center justify-center p-8">
              <p className="text-4xl md:text-5xl font-bold text-center text-gray-900 leading-tight">
                {translatedText}
              </p>
            </div>
            {confidence > 0 && (
              <div className="absolute top-6 right-6 text-sm text-green-600 bg-green-50 px-2 py-1 rounded-md font-medium">
                {Math.round(confidence * 100)}% Match
              </div>
            )}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
               <button onClick={() => speakText(translatedText)} className="flex items-center gap-2 text-gray-600 hover:text-primary transition">
                 <Volume2 className="w-5 h-5" /> Play Audio
               </button>
            </div>
          </div>

          {/* Speech to Text Output */}
          <div className="card flex-1 flex flex-col border-accent/20 bg-white min-h-[250px]">
             <h3 className="text-gray-500 font-medium mb-4 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-accent"></span> Hearing Person Speaking
             </h3>
             <div className="flex-grow flex items-center justify-center p-8 bg-gray-50 rounded-xl mb-4 border border-gray-100 min-h-[150px]">
               <p className="text-3xl font-medium text-gray-800 text-center">
                 {hearingText || "Press microphone and speak..."}
               </p>
             </div>
             <button 
               onClick={toggleListen}
               className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-medium transition ${isListening ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'}`}
             >
               <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} /> 
               {isListening ? 'Listening...' : 'Tap to Speak'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
