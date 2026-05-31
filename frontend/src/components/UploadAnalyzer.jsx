import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import axios from 'axios';
import FeedbackReport from './FeedbackReport';
import AIChat from './AIChat';

export default function UploadAnalyzer() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [report, setReport] = useState(null);
    const [error, setError] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const navigate = useNavigate();

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                setSelectedFile(file);
                setError('');
            } else {
                setError('Please upload an image file (JPG or PNG)');
            }
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.type.startsWith('image/')) {
                setSelectedFile(file);
                setError('');
            } else {
                setError('Please upload an image file (JPG or PNG)');
            }
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setIsAnalyzing(true);
        setError('');
        const formData = new FormData();
        formData.append('file', selectedFile);

        const currentUserId = localStorage.getItem('userId');
        const userPosition = localStorage.getItem('position') || 'Batsman';
        const userExperience = localStorage.getItem('experienceLevel') || 'Intermediate';

        formData.append('userId', currentUserId);
        formData.append('position', userPosition);
        formData.append('experienceLevel', userExperience);

        try {
            const response = await axios.post('http://localhost:8080/api/sessions/analyze', formData);
            if (response.data && response.data.id) {
                setReport(response.data);
                // Scroll to report
                setTimeout(() => {
                    document.getElementById('feedback-report')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            } else {
                throw new Error('Invalid response from server');
            }
        } catch (err) {
            setError("Analysis failed. Please try again with a clearer image of your stance.");
            console.error("Upload error:", err);
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (report) {
        return (
            <div className="space-y-12 pb-12 animate-in-up">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900">✅ Analysis Complete!</h2>
                        <p className="text-slate-600 mt-1">Your AI-powered coaching feedback</p>
                    </div>
                    <button
                        onClick={() => {
                            setReport(null);
                            setSelectedFile(null);
                        }}
                        className="btn-secondary"
                    >
                        ← Analyze Another
                    </button>
                </div>

                {/* Feedback Report */}
                <div id="feedback-report">
                    <FeedbackReport data={report} />
                </div>

                {/* AI Chat - Always Visible with Strong Styling */}
                <div className="border-t-4 border-blue-500 pt-12">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900">💬 Ask Your AI Coach</h2>
                        <p className="text-slate-600 mt-1">Get personalized guidance and answers to your questions</p>
                    </div>
                    <AIChat sessionId={report.id} />
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in-up">
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900">Upload & Analyze</h2>
                <p className="text-slate-600 mt-1">Record your stance or upload a recent image for instant AI analysis</p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                    <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                    <p className="text-red-700 text-sm">{error}</p>
                </div>
            )}

            {/* Upload Area */}
            <div className="card p-12 mb-6">
                <input
                    type="file"
                    id="file-upload"
                    accept="image/jpeg, image/png"
                    onChange={handleFileChange}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className="hidden"
                />

                <label
                    htmlFor="file-upload"
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                        dragActive
                            ? 'bg-blue-50 border-blue-400'
                            : 'hover:bg-slate-50'
                    }`}
                >
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-all ${
                        dragActive
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-slate-100 text-slate-400'
                    }`}>
                        <Upload size={32} />
                    </div>

                    <h3 className="text-xl font-semibold text-slate-900 mb-1">
                        Drag & drop your image here
                    </h3>
                    <p className="text-slate-600 mb-2">or click to select a file</p>
                    <p className="text-sm text-slate-500">JPG or PNG • Max 10MB</p>
                </label>
            </div>

            {/* Selected File Info */}
            {selectedFile && (
                <div className="card p-6 mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="text-green-600" size={32} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{selectedFile.name}</p>
                            <p className="text-sm text-slate-600">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSelectedFile(null)}
                            className="btn-secondary btn-sm"
                        >
                            Change
                        </button>
                    </div>
                </div>
            )}

            {/* Upload Button */}
            <button
                onClick={handleUpload}
                disabled={isAnalyzing || !selectedFile}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-lg py-4 mb-6"
            >
                {isAnalyzing ? (
                    <>
                        <Loader className="animate-spin" size={20} />
                        Analyzing Your Stance...
                    </>
                ) : (
                    <>
                        <Upload size={20} />
                        {selectedFile ? 'Upload & Analyze' : 'Select Image to Continue'}
                    </>
                )}
            </button>

            {/* Help Text */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h4 className="font-semibold text-slate-900 mb-3">📸 Tips for Best Results:</h4>
                <ul className="space-y-2 text-slate-600 text-sm">
                    <li>✓ Take a clear, well-lit image of your batting stance</li>
                    <li>✓ Show your full body from head to toe</li>
                    <li>✓ Stand against a plain background if possible</li>
                    <li>✓ Ensure your stance is natural and ready to bat</li>
                </ul>
            </div>

            {/* Recent Analyses Note */}
            <div className="mt-8 pt-8 border-t border-slate-200">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="text-slate-600 hover:text-blue-600 font-medium transition-colors"
                >
                    ← Back to Dashboard
                </button>
            </div>
        </div>
    );
}