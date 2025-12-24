import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Loader2, Bot, User, FileText, Download } from 'lucide-react';

// ============= COPILOT SERVICE =============

class CopilotService {
  constructor(config) {
    this.apiUrl = config.apiUrl;
    this.wsUrl = config.wsUrl;
    this.userId = config.userId;
    this.sessionId = config.sessionId;
    this.ws = null;
  }

  // Connect WebSocket for real-time sync
  connectWebSocket(onMessage, onError) {
    this.ws = new WebSocket(this.wsUrl);

    this.ws.onopen = () => {
      console.log('✅ Copilot WebSocket connected');
      // Send identification
      this.ws?.send(JSON.stringify({
        type: 'CONNECT',
        user_id: this.userId,
        session_id: this.sessionId
      }));
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);
    };

    this.ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      onError(error);
    };

    this.ws.onclose = () => {
      const msg = '👋 WebSocket disconnected';
      console.log(msg);
      // Attempt reconnect after 3 seconds
      setTimeout(() => this.connectWebSocket(onMessage, onError), 3000);
    };
  }

  // Send calculator state update via WebSocket
  syncCalculatorState(state) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'STATE_UPDATE',
        state: state,
        user_id: this.userId,
        session_id: this.sessionId,
        timestamp: Date.now()
      }));
    }
  }

  // Send chat message via REST API
  async sendMessage(message, calculatorState) {
    const response = await fetch(`${this.apiUrl}/api/copilot/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        calculator_state: calculatorState,
        session_id: this.sessionId,
        user_id: this.userId
      })
    });

    if (!response.ok) {
      throw new Error(`Copilot API error: ${response.statusText}`);
    }

    return response.json();
  }

  // Disconnect WebSocket
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// ============= COPILOT CHAT COMPONENT =============

export const CopilotChat = ({
  calculatorState,
  onCalculatorUpdate,
  userId,
  sessionId,
  apiUrl = 'http://localhost:8080',
  wsUrl = 'ws://localhost:8080/ws/copilot/sync'
}) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copilotService, setCopilotService] = useState(null);
  const [proactiveSuggestion, setProactiveSuggestion] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize copilot service
  useEffect(() => {
    const service = new CopilotService({
      apiUrl,
      wsUrl,
      userId,
      sessionId
    });

    // Handle WebSocket messages
    service.connectWebSocket(
      (data) => {
        if (data.type === 'PROACTIVE_SUGGESTION') {
          setProactiveSuggestion(data.content);
        } else if (data.type === 'CONNECTED') {
          console.log('Copilot connected:', data.message);
        }
      },
      (error) => {
        console.error('WebSocket error:', error);
      }
    );

    setCopilotService(service);

    // Cleanup on unmount
    return () => {
      service.disconnect();
    };
  }, [apiUrl, wsUrl, userId, sessionId]);

  // Sync calculator state changes via WebSocket
  useEffect(() => {
    if (copilotService) {
      copilotService.syncCalculatorState(calculatorState);
    }
  }, [calculatorState, copilotService]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message
  const handleSendMessage = useCallback(async () => {
    if (!inputValue.trim() || !copilotService) return;

    const userMessage = {
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString()
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setProactiveSuggestion(null); // Clear any proactive suggestion

    try {
      // Call copilot API
      const response = await copilotService.sendMessage(inputValue, calculatorState);

      // Add assistant response
      const assistantMessage = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date().toISOString(),
        metadata: {
          calculator_updates: response.calculator_updates,
          artifacts: response.artifacts
        }
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Apply calculator updates
      if (response.calculator_updates && response.calculator_updates.length > 0) {
        onCalculatorUpdate(response.calculator_updates);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Add error message
      const errorMessage = {
        role: 'assistant',
        content: '⚠️ Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [inputValue, copilotService, calculatorState, onCalculatorUpdate]);

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Accept proactive suggestion
  const handleAcceptSuggestion = () => {
    if (proactiveSuggestion) {
      setInputValue(proactiveSuggestion);
      setProactiveSuggestion(null);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border border-indigo-100">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="p-2 bg-blue-500 rounded-lg">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Collections ROI Copilot</h2>
          <p className="text-sm text-gray-600">Ask me anything about your ROI calculations</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 max-h-[600px]">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Bot className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Hi! I'm your Collections ROI Copilot
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              I can help you understand calculations, modify inputs through chat, 
              run scenarios, and generate reports. What would you like to explore?
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-blue-600" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-lg px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm">{message.content}</div>

              {/* Show artifacts if present */}
              {message.metadata?.artifacts && message.metadata.artifacts.length > 0 && (
                <div className="mt-3 space-y-2">
                  {message.metadata.artifacts.map((artifact) => (
                    <a
                      key={artifact.id}
                      href={artifact.download_url}
                      className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200 hover:bg-gray-50 transition-colors"
                      download
                    >
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">
                        {artifact.title}
                      </span>
                      <Download className="w-4 h-4 ml-auto text-gray-400" />
                    </a>
                  ))}
                </div>
              )}

              <div className="text-[10px] opacity-70 mt-1 text-right">
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>

            {message.role === 'user' && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <User className="w-5 h-5 text-gray-600" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <Bot className="w-5 h-5 text-blue-600" />
            </div>
            <div className="bg-gray-100 rounded-lg px-4 py-3">
              <Loader2 className="w-5 h-5 animate-spin text-gray-600" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Proactive Suggestion */}
      {proactiveSuggestion && (
        <div className="px-6 py-3 border-t border-gray-200 bg-amber-50">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-900 mb-1">💡 Suggestion:</p>
              <p className="text-sm text-amber-800">{proactiveSuggestion}</p>
            </div>
            <button
              onClick={handleAcceptSuggestion}
              className="text-sm font-medium text-amber-900 hover:text-amber-700 whitespace-nowrap"
            >
              Ask this
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-[10px] text-gray-500 mt-2 text-center">
          Collections ROI AI Copilot v1.0
        </p>
      </div>
    </div>
  );
};
