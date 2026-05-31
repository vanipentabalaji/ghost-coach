import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Zap } from 'lucide-react';
import axios from 'axios';

export default function AIChat({ sessionId }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input;
        const newMessages = [...messages, { role: 'USER', text: userMessage }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        try {
            const response = await axios.post(`http://localhost:8080/api/sessions/${sessionId}/chat`, {
                message: userMessage
            });
            setMessages([...newMessages, { role: 'AI', text: response.data }]);
        } catch (error) {
            console.error("Chat error", error);
            setMessages([...newMessages, { 
                role: 'AI', 
                text: 'Sorry, I encountered an error. Please try again.'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const suggestedQuestions = [
        "How do I improve my backlift?",
        "What's wrong with my stance?",
        "Give me tips to bat better",
        "How can I fix my technique?"
    ];

    return (
        <div className="card overflow-hidden flex flex-col h-[600px] md:h-[700px]">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <Zap size={20} />
                    </div>
                    <div>
                        <h3 className="font-semibold">AI Coaching Assistant</h3>
                        <p className="text-sm text-blue-100">Ask anything about your technique</p>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-slate-50 to-white">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                            <MessageSquare className="text-blue-600" size={32} />
                        </div>
                        <h4 className="font-semibold text-slate-900 mb-2">No questions yet?</h4>
                        <p className="text-slate-600 mb-6 max-w-sm">
                            Ask our AI coach anything about your batting technique and get personalized feedback!
                        </p>
                        <div className="space-y-2 w-full">
                            {suggestedQuestions.map((question, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        setInput(question);
                                    }}
                                    className="w-full p-3 text-left text-sm bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-blue-200 transition-all text-slate-700 hover:text-blue-600 font-medium"
                                >
                                    💬 {question}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`flex ${msg.role === 'USER' ? 'justify-end' : 'justify-start'} animate-in-up`}
                    >
                        <div
                            className={`rounded-2xl px-4 py-3 max-w-[80%] break-words text-sm ${
                                msg.role === 'USER'
                                    ? 'message-user shadow-lg'
                                    : 'message-ai shadow-md'
                            }`}
                        >
                            {msg.text}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="message-ai">
                            <div className="flex gap-2 items-center">
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-slate-200 p-4">
                <form onSubmit={sendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your coach..."
                        disabled={isLoading}
                        className="input-field flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="btn-primary btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send size={18} />
                    </button>
                </form>
                <p className="text-xs text-slate-500 mt-2 text-center">
                    💡 Ask follow-up questions about your technique for more detailed guidance
                </p>
            </div>
        </div>
    );
}