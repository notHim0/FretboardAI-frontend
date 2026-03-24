// src/pages/HomePage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadAudio, pollJobStatus } from "../services/api";

export default function HomePage() {
	const navigate = useNavigate();
	const [file, setFile] = useState<File | null>(null);
	const [uploading, setUploading] = useState(false);
	const [processing, setProcessing] = useState(false);
	const [progress, setProgress] = useState(0);
	const [error, setError] = useState("");

	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selected = e.target.files?.[0];
		if (selected) {
			if (selected.size > 50 * 1024 * 1024) {
				setError("File too large (max 50MB)");
				return;
			}
			setFile(selected);
			setError("");
		}
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		const dropped = e.dataTransfer.files[0];
		if (dropped) {
			setFile(dropped);
			setError("");
		}
	};

	const handleUpload = async () => {
		if (!file) return;

		try {
			setUploading(true);
			setError("");

			const response = await uploadAudio(file);

			setUploading(false);
			setProcessing(true);
			setProgress(10);

			await pollJobStatus(response.job_id, (status) => {
				if (status.status === "processing") {
					setProgress(50);
				}
			});

			setProgress(100);
			navigate(`/analyse/player/${response.job_id}`);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Upload failed");
			setUploading(false);
			setProcessing(false);
		}
	};

	return (
		<div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-black via-gray-700 to-blue-300">
			<div className="max-w-2xl w-full space-y-8">
				{/* Header */}
				<div className="text-center">
					<h1 className="text-6xl font-bold text-white mb-4">FretboardAI</h1>
					<p className="text-2xl text-white/90">
						AI-powered guitar transcription
					</p>
				</div>

				{/* Upload Card */}
				<div className="bg-white rounded-3xl shadow-2xl p-8">
					<div
						onDrop={handleDrop}
						onDragOver={(e) => e.preventDefault()}
						className="border-4 border-dashed border-purple-300 rounded-2xl p-16 text-center hover:border-purple-500 transition-colors cursor-pointer"
					>
						<input
							type="file"
							accept=".mp3,.wav,.m4a,.flac,.ogg"
							onChange={handleFileSelect}
							className="hidden"
							id="file-upload"
							disabled={uploading || processing}
						/>
						<label htmlFor="file-upload" className="cursor-pointer">
							<div className="text-6xl mb-4">📁</div>
							<p className="text-2xl font-semibold mb-2 text-gray-800">
								{file ? file.name : "Drop your audio file here"}
							</p>
							<p className="text-gray-500 text-lg">or click to browse</p>
							<p className="text-sm text-gray-400 mt-4">
								Supports: MP3, WAV, M4A, FLAC, OGG (max 50MB)
							</p>
						</label>
					</div>

					{error && (
						<div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
							<p className="text-red-600 text-center">{error}</p>
						</div>
					)}

					{(uploading || processing) && (
						<div className="mt-8">
							<div className="bg-purple-100 rounded-full h-6 overflow-hidden">
								<div
									className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-500 ease-out"
									style={{ width: `${progress}%` }}
								/>
							</div>
							<p className="text-center mt-3 text-gray-700 font-medium">
								{uploading ? "Uploading..." : `Processing... ${progress}%`}
							</p>
						</div>
					)}

					<button
						onClick={handleUpload}
						disabled={!file || uploading || processing}
						className="w-full mt-8 bg-blue-400 text-white py-5 rounded-2xl font-bold text-xl hover:bg-blue-700 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:hover:scale-100"
					>
						{uploading
							? "Uploading..."
							: processing
								? "Processing..."
								: "🚀 Transcribe Audio"}
					</button>

					<button
						onClick={() => navigate("/dashboard")}
						className="w-full mt-4 bg-gray-100 text-gray-700 py-4 rounded-2xl font-semibold text-lg hover:bg-gray-200 transition-colors"
					>
						📚 View Past Transcriptions
					</button>
				</div>

				{/* Features */}
				<div className="grid grid-cols-3 gap-6 text-white text-center">
					<div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
						<div className="text-4xl mb-3">🎵</div>
						<p className="font-bold text-lg">AI Separation</p>
						<p className="text-sm text-white/80 mt-2">Isolate guitar tracks</p>
					</div>
					<div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
						<div className="text-4xl mb-3">⚡</div>
						<p className="font-bold text-lg">MIDI Export</p>
						<p className="text-sm text-white/80 mt-2">
							Accurate note detection
						</p>
					</div>
					<div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
						<div className="text-4xl mb-3">🎸</div>
						<p className="font-bold text-lg">Fretboard View</p>
						<p className="text-sm text-white/80 mt-2">Visual playback</p>
					</div>
				</div>
			</div>
		</div>
	);
}
