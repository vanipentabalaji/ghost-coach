import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Zap, Trophy, TrendingUp, Eye, EyeOff, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function AuthForm() {
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        fullName: '', 
        passwordHash: '', 
        position: 'Batsman', 
        experienceLevel: 'Beginner'
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

        try {
            const response = await axios.post(`http://localhost:8080${endpoint}`, formData);
            localStorage.setItem('userId', response.data.id);
            localStorage.setItem('userName', response.data.fullName);
            // Prefer server-returned values (login returns full user); fall back to form values
            localStorage.setItem('position', response.data.position || formData.position);
            localStorage.setItem('experienceLevel', response.data.experienceLevel || formData.experienceLevel);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || "Authentication failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-5xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                    {/* Left Side - Features */}
                    <div className="hidden md:flex flex-col justify-center space-y-8">
                        <div>
                            <h1 className="text-5xl font-bold gradient-text mb-4">Ghost Coach</h1>
                            <p className="text-xl text-slate-600">AI-Powered Cricket Training Analysis</p>
                        </div>

                        <div className="space-y-6">
                            {[
                                { icon: Zap, title: 'Instant Analysis', desc: 'Get real-time feedback on your technique' },
                                { icon: Trophy, title: 'Improve Skills', desc: 'Track progress and identify weak areas' },
                                { icon: TrendingUp, title: 'Expert Insights', desc: 'AI-powered recommendations from cricket experts' }
                            ].map((feature, idx) => {
                                const Icon = feature.icon;
                                return (
                                    <div key={idx} className="flex gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                            <Icon className="text-blue-600" size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                                            <p className="text-slate-600 text-sm">{feature.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="pt-8 border-t border-slate-200">
                            <p className="text-slate-600 text-sm">
                                🏏 Join thousands of cricketers improving their game with AI coaching
                            </p>
                        </div>
                    </div>

                    {/* Right Side - Auth Form */}
                    <div className="flex flex-col justify-center">
                        <div className="card p-8">
                            {/* Form Header */}
                            <div className="mb-8">
                                <h2 className="text-3xl font-bold text-slate-900 mb-2">
                                    {isLogin ? '👋 Welcome Back' : '🚀 Get Started'}
                                </h2>
                                <p className="text-slate-600">
                                    {isLogin ? 'Sign in to continue your training' : 'Create your coaching profile'}
                                </p>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                                    <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                                    <p className="text-red-700 text-sm">{error}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Full Name */}
                                <div className="form-group">
                                    <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 mb-2">
                                        Full Name
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                        <input
                                            type="text"
                                            id="fullName"
                                            name="fullName"
                                            required
                                            placeholder="Enter your full name"
                                            className="input-field !pl-11 w-full"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                {/* Position (Register Only) */}
                                {!isLogin && (
                                    <div className="form-group">
                                        <label htmlFor="position" className="block text-sm font-semibold text-slate-700 mb-2">
                                            Your Position
                                        </label>
                                        <select
                                            id="position"
                                            name="position"
                                            className="input-field appearance-none"
                                            value={formData.position}
                                            onChange={handleChange}
                                        >
                                            <option>Batsman</option>
                                            <option>Fast Bowler</option>
                                            <option>Spin Bowler</option>
                                            <option>Wicketkeeper</option>
                                        </select>
                                    </div>
                                )}

                                {/* Experience Level (Register Only) */}
                                {!isLogin && (
                                    <div className="form-group">
                                        <label htmlFor="experienceLevel" className="block text-sm font-semibold text-slate-700 mb-2">
                                            Experience Level
                                        </label>
                                        <select
                                            id="experienceLevel"
                                            name="experienceLevel"
                                            className="input-field appearance-none"
                                            value={formData.experienceLevel}
                                            onChange={handleChange}
                                        >
                                            <option>Beginner</option>
                                            <option>Intermediate</option>
                                            <option>Advanced</option>
                                        </select>
                                    </div>
                                )}

                                {/* Password */}
                                <div className="form-group">
                                    <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="password"
                                            name="passwordHash"
                                            required
                                            placeholder="Enter a secure password"
                                            className="input-field !pl-11 w-full"
                                            value={formData.passwordHash}
                                            onChange={handleChange}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full btn-primary mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isLoading ? (
                                        <>
                                            <div className="spinner"></div>
                                            Processing...
                                        </>
                                    ) : (
                                        isLogin ? '🔓 Sign In' : '✨ Create Account'
                                    )}
                                </button>
                            </form>

                            {/* Toggle Auth Mode */}
                            <div className="mt-8 pt-8 border-t border-slate-200">
                                <p className="text-center text-slate-600">
                                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                                    <button
                                        onClick={() => {
                                            setIsLogin(!isLogin);
                                            setError('');
                                        }}
                                        className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                                    >
                                        {isLogin ? 'Sign up' : 'Sign in'}
                                    </button>
                                </p>
                            </div>
                        </div>

                        {/* Demo Note */}
                        <p className="text-xs text-slate-500 text-center mt-6">
                            Demo Mode: Use any credentials to test the application
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}