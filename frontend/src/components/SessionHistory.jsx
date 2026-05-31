import { useState, useEffect, useRef } from 'react';
import { Clock, Zap, Trophy, ChevronDown } from 'lucide-react';
import axios from 'axios';

export default function SessionHistory() {
    const [sessions, setSessions] = useState([]);
    const [compareMode, setCompareMode] = useState(false);
    const [selectedForCompare, setSelectedForCompare] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const comparisonRef = useRef(null);

    useEffect(() => {
        const userId = localStorage.getItem('userId');
        if (userId) {
            axios.get(`http://localhost:8080/api/sessions/user/${userId}`)
                .then(res => setSessions(res.data || []))
                .catch(err => {
                    console.error('Error loading sessions:', err);
                    setSessions([]);
                })
                .finally(() => setIsLoading(false));
        }
    }, []);

    // Scroll to comparison view when it appears
    useEffect(() => {
        if (compareMode && selectedForCompare.length === 2 && comparisonRef.current) {
            setTimeout(() => {
                comparisonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }, [compareMode, selectedForCompare]);

    const toggleCompare = (id) => {
        if (selectedForCompare.includes(id)) {
            setSelectedForCompare(selectedForCompare.filter(sessionId => sessionId !== id));
        } else if (selectedForCompare.length < 2) {
            setSelectedForCompare([...selectedForCompare, id]);
        }
    };

    const getSelectedSessions = () => {
        return selectedForCompare
            .map(id => sessions.find(s => s.id === id))
            .filter(s => s !== undefined);
    };

    const getScoreColor = (score) => {
        if (score >= 7) return 'text-green-600';
        if (score >= 5) return 'text-amber-600';
        return 'text-red-600';
    };

    const getScoreBgColor = (score) => {
        if (score >= 7) return 'bg-green-50 border-green-200';
        if (score >= 5) return 'bg-amber-50 border-amber-200';
        return 'bg-red-50 border-red-200';
    };

    return (
        <div className="card p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">📊 Training History</h2>
                    <p className="text-slate-600 mt-1">Track your progress over time</p>
                </div>

                {sessions.length >= 2 && (
                    <button
                        onClick={() => {
                            setCompareMode(!compareMode);
                            setSelectedForCompare([]);
                        }}
                        className={`btn-secondary transition-all ${compareMode ? 'ring-2 ring-blue-300' : ''}`}
                    >
                        {compareMode ? '✕ Cancel Compare' : '⚖️ Compare Sessions'}
                    </button>
                )}
            </div>

            {/* Empty State */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="inline-block w-16 h-16 bg-slate-200 rounded-full animate-pulse mb-4"></div>
                    <p className="text-slate-600">Loading your sessions...</p>
                </div>
            ) : sessions.length === 0 ? (
                <div className="text-center py-16">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Zap className="text-slate-400" size={40} />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2">No Sessions Yet</h3>
                    <p className="text-slate-600">Upload your first stance to get started with AI-powered coaching!</p>
                </div>
            ) : (
                <>
                    {/* Compare Mode Info */}
                    {compareMode && (
                        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 font-medium">
                            Select two sessions to compare your progress ({selectedForCompare.length}/2 selected)
                        </div>
                    )}

                    {/* Sessions Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        {sessions.map((session) => (
                            <div
                                key={session.id}
                                onClick={() => compareMode && toggleCompare(session.id)}
                                className={`card p-6 transition-all ${
                                    compareMode ? 'cursor-pointer' : ''
                                } ${
                                    selectedForCompare.includes(session.id)
                                        ? 'ring-2 ring-blue-400 transform scale-105'
                                        : compareMode ? 'hover:shadow-lg' : ''
                                }`}
                            >
                                {/* Session Date & Score */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} className="text-slate-400" />
                                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                            {new Date(session.createdAt).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                    {compareMode && (
                                        <div
                                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                                selectedForCompare.includes(session.id)
                                                    ? 'bg-blue-500 border-blue-500'
                                                    : 'border-slate-300 hover:border-blue-400'
                                            }`}
                                        >
                                            {selectedForCompare.includes(session.id) && (
                                                <span className="text-white text-xs font-bold">✓</span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Score Card */}
                                <div className={`border rounded-lg p-4 mb-4 ${getScoreBgColor(session.overallScore)}`}>
                                    <p className="text-xs font-medium text-slate-600 mb-1">Overall Score</p>
                                    <p className={`text-3xl font-bold ${getScoreColor(session.overallScore)}`}>
                                        {session.overallScore}
                                        <span className="text-sm text-slate-500">/10</span>
                                    </p>
                                </div>

                                {/* Priority Fix */}
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Priority Fix</p>
                                    <p className="text-sm text-slate-700 line-clamp-2 leading-relaxed">
                                        {session.priorityFix}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Comparison View */}
                    {compareMode && selectedForCompare.length === 2 && getSelectedSessions().length === 2 && (
                        <div ref={comparisonRef} className="card bg-gradient-to-br from-blue-900 via-slate-900 to-slate-900 text-white p-8 overflow-hidden animate-in-up border-blue-700 shadow-2xl">
                            <div className="mb-8 border-b border-slate-700 pb-6">
                                <h3 className="text-3xl font-bold mb-2">📈 Progress Comparison</h3>
                                <p className="text-slate-300">Your improvement journey</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {getSelectedSessions().map((session, index) => {
                                    const isSecond = index === 1;
                                    const prevSession = isSecond ? getSelectedSessions()[0] : null;
                                    const scoreChange = isSecond && prevSession ? session.overallScore - prevSession.overallScore : 0;

                                    if (!session) return null;

                                    return (
                                        <div key={session.id} className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-xl p-6 border border-slate-700 hover:border-blue-600 transition-all">
                                            <div className="flex items-center justify-between mb-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-500/30 flex items-center justify-center">
                                                        <span className="text-white font-bold">{index + 1}</span>
                                                    </div>
                                                    <p className="text-sm font-medium text-slate-400">
                                                        Session {index + 1}
                                                    </p>
                                                </div>
                                                <span className="text-xs px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full font-medium border border-blue-500/30">
                                                    {new Date(session.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>

                                            {/* Score Display */}
                                            <div className="mb-6 pb-6 border-b border-slate-700">
                                                <p className="text-5xl font-bold mb-3 text-white">
                                                    {session.overallScore}
                                                    <span className="text-2xl text-slate-400 ml-2">/10</span>
                                                </p>
                                                {isSecond && scoreChange !== 0 && (
                                                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg font-semibold text-sm ${
                                                        scoreChange > 0 
                                                            ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                                                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                                                    }`}>
                                                        {scoreChange > 0 ? '📈' : '📉'} {scoreChange > 0 ? '+' : ''}{scoreChange} points
                                                    </div>
                                                )}
                                            </div>

                                            {/* Feedback Details */}
                                            <div className="space-y-4">
                                                <div className="bg-red-500/20 rounded-lg p-4 border border-red-500/30">
                                                    <p className="text-xs font-bold text-red-300 mb-2 uppercase tracking-wide">⚠️ Priority Fix</p>
                                                    <p className="text-sm text-red-100 leading-relaxed">{session.priorityFix}</p>
                                                </div>
                                                <div className="bg-blue-500/20 rounded-lg p-4 border border-blue-500/30">
                                                    <p className="text-xs font-bold text-blue-300 mb-2 uppercase tracking-wide">💪 Drill</p>
                                                    <p className="text-sm text-blue-100 leading-relaxed">{session.drillSuggestion}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Improvement Summary */}
                            {getSelectedSessions().length === 2 && (() => {
                                const scoreChange = getSelectedSessions()[1].overallScore - getSelectedSessions()[0].overallScore;
                                return scoreChange !== 0 ? (
                                    <div className="mt-8 p-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg border border-green-500/30">
                                        <p className="text-sm font-semibold text-green-300 flex items-center gap-2">
                                            <span className="text-2xl">✨</span>
                                            {scoreChange > 0 
                                                ? `Great improvement! You've gained ${scoreChange} points. Keep up the excellent work!` 
                                                : `Keep practicing! Focus on the priority fix to see improvement in your next session.`}
                                        </p>
                                    </div>
                                ) : null;
                            })()}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}