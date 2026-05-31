import { CheckCircle, AlertTriangle, Zap, TrendingUp } from 'lucide-react';

export default function FeedbackReport({ data }) {
    const scoreColor = data.overallScore >= 7 ? 'green' : data.overallScore >= 5 ? 'amber' : 'red';
    const scoreClasses = {
        green: 'from-green-600 to-emerald-600',
        amber: 'from-amber-600 to-orange-600',
        red: 'from-red-600 to-rose-600'
    };

    return (
        <div className="space-y-6 animate-in-up">
            {/* Score Card */}
            <div className={`card bg-gradient-to-br ${scoreClasses[scoreColor]} text-white overflow-hidden`}>
                <div className="p-8 md:p-12">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white/80 text-lg mb-2">Overall Performance</p>
                            <p className="text-6xl md:text-7xl font-bold">{data.overallScore}<span className="text-4xl text-white/60">/10</span></p>
                        </div>
                        <div className="hidden md:block w-32 h-32 bg-white/20 rounded-full flex items-center justify-center">
                            <div className="text-center">
                                <TrendingUp size={48} className="mx-auto opacity-60" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Priority Fix */}
            <div className="card p-6 md:p-8 border-l-4 border-red-500">
                <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="text-red-600" size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-900 mb-2">🎯 Priority Fix</h3>
                        <p className="text-slate-700 leading-relaxed">{data.priorityFix}</p>
                    </div>
                </div>
            </div>

            {/* Strengths & Areas to Improve */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="card p-6 md:p-8 border-l-4 border-green-500">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <CheckCircle className="text-green-600" size={20} />
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg">✨ Strengths</h3>
                    </div>
                    <ul className="space-y-3">
                        {data.strengths?.map((strength, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                                <span className="text-green-500 font-bold text-lg flex-shrink-0">✓</span>
                                <span className="text-slate-700">{strength}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Areas to Improve */}
                <div className="card p-6 md:p-8 border-l-4 border-amber-500">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                            <AlertTriangle className="text-amber-600" size={20} />
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg">🔧 Areas to Improve</h3>
                    </div>
                    <ul className="space-y-3">
                        {data.areasToImprove?.map((area, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                                <span className="text-amber-500 font-bold text-lg flex-shrink-0">!</span>
                                <span className="text-slate-700">{area}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Drill Suggestion */}
            <div className="card p-6 md:p-8 bg-gradient-to-br from-blue-50 to-cyan-50 border-l-4 border-blue-500">
                <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Zap className="text-blue-600" size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-900 mb-2">💪 Recommended Drill</h3>
                        <p className="text-slate-700 leading-relaxed mb-4">{data.drillSuggestion}</p>
                        <div className="bg-blue-100/50 border border-blue-200 rounded-lg p-4">
                            <p className="text-sm text-slate-700">
                                <span className="font-semibold text-blue-600">💡 Tip:</span> Practice this drill for 5-10 minutes daily to see improvements in your technique within a week.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Next Steps */}
            <div className="card p-6 md:p-8 bg-gradient-to-r from-slate-50 to-slate-100">
                <h3 className="font-bold text-slate-900 mb-4">📋 Next Steps</h3>
                <ol className="space-y-3 text-slate-700">
                    <li className="flex gap-3">
                        <span className="font-bold text-blue-600 flex-shrink-0">1.</span>
                        <span>Practice the recommended drill for 5-10 minutes daily</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="font-bold text-blue-600 flex-shrink-0">2.</span>
                        <span>Upload a new video in 3-5 days to track your progress</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="font-bold text-blue-600 flex-shrink-0">3.</span>
                        <span>Ask follow-up questions in the chat for specific guidance</span>
                    </li>
                </ol>
            </div>
        </div>
    );
}