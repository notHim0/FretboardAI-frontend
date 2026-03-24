// src/pages/PlayerPage.tsx - With Side Navigation & Upload
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	getJobResult,
	uploadAudio,
	pollJobStatus,
	listJobs,
} from "../services/api";
import type { TranscriptionResult, Job } from "../types";
import Fretboard from "../components/Fretboard";

export default function PlayerPage() {
	const { jobId } = useParams<{ jobId: string }>();
	const navigate = useNavigate();

	const [result, setResult] = useState<TranscriptionResult | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const [isPlaying, setIsPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [bpm] = useState(140);

	// Side nav state
	const [sideNavOpen, setSideNavOpen] = useState(false);
	const [recentJobs, setRecentJobs] = useState<Job[]>([]);
	const [uploading, setUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);

	const audioRef = useRef<HTMLAudioElement>(null);
	const animationFrameRef = useRef<number>(0);
	const fileInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!jobId) return;

		const loadResult = async () => {
			try {
				const data = await getJobResult(parseInt(jobId));
				setResult(data);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load result");
			} finally {
				setLoading(false);
			}
		};

		loadResult();
	}, [jobId]);

	useEffect(() => {
		// Load recent jobs when side nav opens
		if (sideNavOpen) {
			loadRecentJobs();
		}
	}, [sideNavOpen]);

	const loadRecentJobs = async () => {
		try {
			const response = await listJobs(10, 0);
			setRecentJobs(response.jobs || []);
		} catch (error) {
			console.error("Failed to load recent jobs:", error);
		}
	};

	useEffect(() => {
		const audio = audioRef.current;
		if (!audio) return;

		const updateTime = () => {
			setCurrentTime(audio.currentTime);
			if (isPlaying) {
				animationFrameRef.current = requestAnimationFrame(updateTime);
			}
		};

		if (isPlaying) {
			animationFrameRef.current = requestAnimationFrame(updateTime);
		}

		return () => {
			if (animationFrameRef.current) {
				cancelAnimationFrame(animationFrameRef.current);
			}
		};
	}, [isPlaying]);

	const togglePlayPause = () => {
		const audio = audioRef.current;
		if (!audio) return;

		if (isPlaying) {
			audio.pause();
		} else {
			audio.play();
		}
		setIsPlaying(!isPlaying);
	};

	const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
		const audio = audioRef.current;
		if (!audio) return;

		const newTime = parseFloat(e.target.value);
		audio.currentTime = newTime;
		setCurrentTime(newTime);
	};

	const formatTime = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const skipBackward = () => {
		const audio = audioRef.current;
		if (!audio) return;
		audio.currentTime = Math.max(0, audio.currentTime - 5);
	};

	const skipForward = () => {
		const audio = audioRef.current;
		if (!audio) return;
		audio.currentTime = Math.min(duration, audio.currentTime + 5);
	};

	const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (file.size > 50 * 1024 * 1024) {
			alert("File too large (max 50MB)");
			return;
		}

		try {
			setUploading(true);
			setUploadProgress(10);

			const response = await uploadAudio(file);
			setUploadProgress(50);

			await pollJobStatus(response.job_id, (status) => {
				if (status.status === "processing") {
					setUploadProgress(75);
				}
			});

			setUploadProgress(100);
			setUploading(false);
			setSideNavOpen(false);

			// Navigate to new job
			navigate(`/player/${response.job_id}`);
			window.location.reload(); // Reload to fetch new data
		} catch (err) {
			alert(err instanceof Error ? err.message : "Upload failed");
			setUploading(false);
			setUploadProgress(0);
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "completed":
				return "bg-green-500/20 text-green-400";
			case "processing":
				return "bg-blue-500/20 text-blue-400";
			case "failed":
				return "bg-red-500/20 text-red-400";
			default:
				return "bg-gray-500/20 text-gray-400";
		}
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-black via-gray-700 to-blue-300 flex items-center justify-center">
				<div className="text-white text-2xl">Loading transcription...</div>
			</div>
		);
	}

	if (error || !result) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-black via-gray-700 to-blue-300 flex items-center justify-center p-4">
				<div className="bg-black/50 backdrop-blur-lg border border-blue-400/30 rounded-3xl p-8 max-w-md">
					<h2 className="text-2xl font-bold text-red-500 mb-4">Error</h2>
					<p className="text-gray-300 mb-6">
						{error || "Transcription not found"}
					</p>
					<button
						onClick={() => navigate("/")}
						className="bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-400 transition-colors"
					>
						Back to Home
					</button>
				</div>
			</div>
		);
	}

	const chordProgression = result.note_groups
		.slice(0, 8)
		.map((g) => g.name.replace(" ", "-"))
		.join(" ~ ");

	return (
		<div className="min-h-screen bg-gradient-to-br from-black via-gray-700 to-blue-300 relative">
			{/* Main Content */}
			<div className="p-4">
				<div className="max-w-7xl mx-auto">
					{/* Top Bar */}
					<div className="flex items-center justify-between mb-4">
						<div className="flex items-center gap-4">
							<select className="bg-black/50 border border-blue-400/30 text-blue-400 px-4 py-2 rounded-lg backdrop-blur-sm">
								<option>6 ♭</option>
							</select>
						</div>

						<div className="flex items-center gap-2">
							<div className="text-right">
								<p className="text-blue-400 text-lg font-semibold">
									{result.analysis.key_signature !== "Unknown"
										? `Key: ${result.analysis.key_signature}`
										: "Analyzing..."}
								</p>
								<p className="text-blue-300/60 text-xs">
									{result.notes.length} notes • {result.note_groups.length}{" "}
									chords
								</p>
							</div>
							<button className="bg-blue-500/20 text-blue-400 p-2 rounded-full border border-blue-400/30">
								<svg
									className="w-5 h-5"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
								</svg>
							</button>
						</div>
					</div>

					{/* Main Player Container */}
					<div className="bg-black/50 backdrop-blur-lg border border-blue-400/30 rounded-3xl p-6 shadow-2xl">
						{/* Chord Progression Display */}
						<div className="bg-black border border-blue-400/20 rounded-2xl p-8 mb-6 min-h-[150px] flex flex-col items-center justify-center">
							<h2 className="text-blue-400 text-2xl font-bold mb-4">
								{result.analysis.key_signature !== "Unknown"
									? result.analysis.key_signature
									: "Song Analysis"}
							</h2>
							<div className="text-blue-300 text-lg font-mono tracking-wider">
								{chordProgression || "Analyzing chord progression..."}
							</div>
						</div>

						<audio
							ref={audioRef}
							src={result.audio_url}
							onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
							onEnded={() => setIsPlaying(false)}
						/>

						{/* Controls Section */}
						<div className="space-y-4">
							{/* BPM and Loop Controls */}
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-4">
									<div className="flex items-center gap-2">
										<input
											type="range"
											min="0"
											max={duration || 0}
											step="0.01"
											value={currentTime}
											onChange={handleSeek}
											className="w-48 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 
                        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500"
										/>
									</div>
									<span className="text-white text-sm font-mono">
										{bpm} bpm
									</span>
									<button className="text-gray-400 hover:text-white transition-colors">
										<svg
											className="w-5 h-5"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
										</svg>
									</button>
									<button className="text-gray-400 hover:text-white transition-colors">
										<svg
											className="w-5 h-5"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
										</svg>
									</button>
								</div>

								{/* Playback Controls */}
								<div className="flex items-center gap-4">
									<button
										onClick={skipBackward}
										className="text-gray-400 hover:text-white transition-colors"
									>
										<svg
											className="w-6 h-6"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
										</svg>
									</button>

									<button className="text-gray-400 hover:text-white transition-colors">
										<svg
											className="w-6 h-6"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z" />
										</svg>
									</button>

									<button
										onClick={togglePlayPause}
										className="bg-blue-500 text-white w-12 h-12 rounded-lg flex items-center justify-center hover:bg-blue-400 transition-colors shadow-lg shadow-blue-500/50"
									>
										{isPlaying ? (
											<svg
												className="w-6 h-6"
												fill="currentColor"
												viewBox="0 0 24 24"
											>
												<path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
											</svg>
										) : (
											<svg
												className="w-6 h-6"
												fill="currentColor"
												viewBox="0 0 24 24"
											>
												<path d="M8 5v14l11-7z" />
											</svg>
										)}
									</button>

									<button
										onClick={skipForward}
										className="text-gray-400 hover:text-white transition-colors"
									>
										<svg
											className="w-6 h-6"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z" />
										</svg>
									</button>

									<button className="text-gray-400 hover:text-white transition-colors">
										<svg
											className="w-6 h-6"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M18 6h2v12h-2zm-3.5 6l-8.5-6v12z" />
										</svg>
									</button>

									<button className="text-gray-400 hover:text-white transition-colors">
										<svg
											className="w-6 h-6"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M6 6h12v12H6z" />
										</svg>
									</button>
								</div>
							</div>

							{/* Fretboard */}
							<Fretboard
								notes={result.notes}
								currentTime={currentTime}
								isPlaying={isPlaying}
							/>

							{/* Analysis Section */}
							<div className="bg-black border border-blue-400/20 rounded-2xl p-6 mt-4">
								<h3 className="text-blue-400 text-xl font-bold mb-4">
									🎼 Music Theory Analysis
								</h3>

								<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
									<div className="space-y-3">
										<div>
											<p className="text-gray-500 text-sm mb-1">
												Key Signature
											</p>
											<p className="text-white text-lg font-semibold">
												{result.analysis.key_signature}
											</p>
										</div>
										<div>
											<p className="text-gray-500 text-sm mb-1">Scale Type</p>
											<p className="text-white text-lg font-semibold">
												{result.analysis.scale_type}
											</p>
										</div>
										<div>
											<p className="text-gray-500 text-sm mb-1">Confidence</p>
											<div className="flex items-center gap-2">
												<div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
													<div
														className="h-full bg-blue-500"
														style={{
															width: `${result.analysis.confidence * 100}%`,
														}}
													/>
												</div>
												<span className="text-blue-400 text-sm font-mono">
													{(result.analysis.confidence * 100).toFixed(0)}%
												</span>
											</div>
										</div>
									</div>

									<div className="md:col-span-2">
										<p className="text-gray-500 text-sm mb-2">
											Analysis Explanation
										</p>
										<div className="bg-blue-500/10 border border-blue-400/20 rounded-xl p-4">
											<p className="text-gray-300 text-sm leading-relaxed">
												{result.analysis.explanation ||
													"No detailed analysis available."}
											</p>
										</div>
									</div>
								</div>

								{result.note_groups.length > 0 && (
									<div className="mt-6">
										<p className="text-gray-500 text-sm mb-3">
											Detected Chords ({result.note_groups.length})
										</p>
										<div className="flex flex-wrap gap-2">
											{result.note_groups.slice(0, 12).map((group) => (
												<div
													key={group.id}
													className="bg-blue-500/20 border border-blue-400/30 px-3 py-1.5 rounded-lg"
												>
													<span className="text-blue-300 font-semibold text-sm">
														{group.name}
													</span>
													<span className="text-gray-500 text-xs ml-2">
														{formatTime(group.time)}
													</span>
												</div>
											))}
											{result.note_groups.length > 12 && (
												<div className="bg-gray-700/50 px-3 py-1.5 rounded-lg">
													<span className="text-gray-400 text-sm">
														+{result.note_groups.length - 12} more
													</span>
												</div>
											)}
										</div>
									</div>
								)}
							</div>
						</div>
					</div>

					{/* Time Display */}
					<div className="text-center mt-4 text-gray-400 text-sm font-mono">
						{formatTime(currentTime)} / {formatTime(duration)}
					</div>
				</div>
			</div>
		</div>
	);
}
