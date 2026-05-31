import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Upload, Clock, Zap, TrendingUp } from 'lucide-react';
import axios from 'axios';
import SessionHistory from './SessionHistory';

export default function Dashboard() {
    const navigate = useNavigate();
    const userName = localStorage.getItem('userName') || 'Player';
    const userPosition = localStorage.getItem('position') || 'Batsman';
    const experienceLevel = localStorage.getItem('experienceLevel') || 'Beginner';
    
    const [sessions, setSessions] = useState([]);
    const [statsLoading, setStatsLoading] = useState(true);

    // Fetch sessions to calculate real stats
    useEffect(() => {
        const userId = localStorage.getItem('userId');
        if (userId) {
            axios.get(`http://localhost:8080/api/sessions/user/${userId}`)
                .then(res => {
                    setSessions(res.data || []);
                })
                .catch(err => {
                    console.error('Error loading sessions:', err);
                    setSessions([]);
                })
                .finally(() => setStatsLoading(false));
        } else {
            setStatsLoading(false);
        }
    }, []);

    // Calculate stats from sessions
    const totalUploads = sessions.length;
    
    // Filter out sessions with null/undefined scores for accurate average
    const validSessions = sessions.filter(s => s.overallScore != null);
    const avgScore = validSessions.length > 0 
        ? Math.round(validSessions.reduce((sum, s) => sum + s.overallScore, 0) / validSessions.length)
        : 0;
    
    // Improvement = newest score - oldest score (sessions sorted DESC, so [0] is newest)
    const improvement = validSessions.length >= 2
        ? sessions[0].overallScore - sessions[sessions.length - 1].overallScore
        : 0;
    const improvementPercent = Math.round((improvement / 10) * 100);

    const stats = [
        { icon: Upload, label: 'Total Uploads', value: totalUploads.toString(), color: 'blue' },
        { icon: Zap, label: 'Avg Score', value: `${avgScore}/10`, color: 'purple' },
        { icon: TrendingUp, label: 'Skill Improvement', value: `${improvementPercent > 0 ? '+' : ''}${improvementPercent}%`, color: 'green' },
        { icon: Clock, label: 'Sessions', value: totalUploads.toString(), color: 'orange' },
    ];

    return (
        <div className="space-y-8 animate-in-up">
            {/* Welcome Header */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <div className="space-y-2">
                        <p className="text-blue-600 font-semibold text-sm">Welcome Back 👋</p>
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-900">
                            {userName}
                        </h1>
                        <p className="text-lg text-slate-600">
                            {userPosition} • {experienceLevel} Level
                        </p>
                    </div>
                    <p className="text-slate-600 mt-4 max-w-md">
                        Ready to improve your cricket technique? Upload a image of your stance and get instant AI-powered feedback from our expert coaching system.
                    </p>
                </div>

                <div className="flex items-center justify-center">
                    <button
                        onClick={() => navigate('/upload')}
                        className="btn-primary group text-lg px-8 py-6 hover:shadow-glow"
                    >
                        <Upload size={24} className="group-hover:animate-bounce-sm" />
                        <span>Upload & Analyze</span>
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, idx) => {
                    const Icon = stat.icon;
                    const colorClasses = {
                        blue: 'bg-blue-100 text-blue-600',
                        purple: 'bg-purple-100 text-purple-600',
                        green: 'bg-green-100 text-green-600',
                        orange: 'bg-orange-100 text-orange-600',
                    };

                    return (
                        <div key={idx} className="card p-6 hover:shadow-xl transition-all">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-600 text-sm font-medium">{stat.label}</p>
                                    <p className="text-3xl font-bold text-slate-900 mt-2">{stat.value}</p>
                                </div>
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[stat.color]}`}>
                                    <Icon size={24} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-2xl p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { num: '1', title: 'Upload Image', desc: 'Record your stance or upload a recent image' },
                        { num: '2', title: 'Get Analysis', desc: 'AI analyzes your technique in real-time' },
                        { num: '3', title: 'Improve', desc: 'Follow personalized recommendations' },
                    ].map((tip, idx) => (
                        <div key={idx} className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                                {tip.num}
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">{tip.title}</h3>
                                <p className="text-slate-600 text-sm mt-1">{tip.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Session History */}
            <SessionHistory />
        </div>
    );
}