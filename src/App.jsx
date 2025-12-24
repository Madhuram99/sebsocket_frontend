import React, { useState } from 'react';
import Calculator from './components/Calculator.jsx';
import { CopilotChat } from './components/CopilotChat.jsx';
import { MessageSquare, X } from 'lucide-react';

const API_URL = "http://localhost:8081";
const WS_URL = "ws://localhost:8081/ws/copilot/sync";
const DEFAULT_USER_ID = "user_demo";
const DEFAULT_SESSION_ID = "session_demo";

function App() {
  // Centralized calculator state, starts null to let Calculator set up initial values
  const [config, setConfig] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Merge backend-supplied calculator field updates (JSON patch style) into local calculator config
  const handleCalculatorUpdate = (updates) => {
    if (!Array.isArray(updates) || updates.length === 0) return;
    setConfig(prev => {
      if (!prev) return prev;
      let next = { ...prev };
      for (const patch of updates) {
        next = { ...next, ...patch };
      }
      return next;
    });
  };

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden relative">
      {/* Calculator panel */}
      <div className="flex-1 overflow-y-auto transition-all duration-300">
        <Calculator config={config} setConfig={setConfig} />
      </div>

      {/* Copilot sidebar */}
      <div
        className={`h-full bg-white shadow-xl z-20 relative flex flex-col transition-all duration-300 ease-in-out ${
          isChatOpen
            ? 'w-[400px] p-4 border-l border-slate-200 opacity-100'
            : 'w-0 p-0 border-none opacity-0 overflow-hidden'
        }`}
      >
        <div className="w-[368px] h-full flex flex-col">
          <button
            onClick={() => setIsChatOpen(false)}
            className="absolute top-6 right-6 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full z-30 transition-colors"
            title="Hide chat"
          >
            <X className="w-5 h-5" />
          </button>
          <CopilotChat
            calculatorState={config}
            onCalculatorUpdate={handleCalculatorUpdate}
            userId={DEFAULT_USER_ID}
            sessionId={DEFAULT_SESSION_ID}
            apiUrl={API_URL}
            wsUrl={WS_URL}
          />
        </div>
      </div>

      {/* Open chat button (FAB) */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="absolute bottom-6 right-6 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 flex items-center justify-center group"
          title="Open AI Copilot"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 whitespace-nowrap font-medium">
            Ask AI
          </span>
        </button>
      )}
    </div>
  );
}

export default App;
