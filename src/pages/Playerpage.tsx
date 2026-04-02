// src/pages/PlayerPage.tsx - With Playback Speed Control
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
import Navbar from "../components/Navbar";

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
	const [playbackSpeed, setPlaybackSpeed] = useState(1);

	// Sidebar state
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [recentJobs, setRecentJobs] = useState<Job[]>([]);
	const [uploading, setUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);

	const audioRef = useRef<HTMLAudioElement>(null);
	const animationFrameRef = useRef<number>(0);
	const fileInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		loadRecentJobs();
	}, []);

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

	const loadRecentJobs = async () => {
		try {
			const response = await listJobs(20, 0);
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

	// Update playback speed when it changes
	useEffect(() => {
		const audio = audioRef.current;
		if (audio) {
			audio.playbackRate = playbackSpeed;
		}
	}, [playbackSpeed]);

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

	// Cycle through playback speeds
	const cyclePlaybackSpeed = () => {
		const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
		const currentIndex = speeds.indexOf(playbackSpeed);
		const nextIndex = (currentIndex + 1) % speeds.length;
		setPlaybackSpeed(speeds[nextIndex]);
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

			await loadRecentJobs();

			navigate(`/analyse/${response.job_id}`);
			window.location.reload();
		} catch (err) {
			alert(err instanceof Error ? err.message : "Upload failed");
			setUploading(false);
			setUploadProgress(0);
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "completed":
				return "bg-green-500/20 text-green-400 border-green-500/30";
			case "processing":
				return "bg-blue-500/20 text-blue-400 border-blue-500/30";
			case "failed":
				return "bg-red-500/20 text-red-400 border-red-500/30";
			default:
				return "bg-gray-500/20 text-gray-400 border-gray-500/30";
		}
	};

	const handleJobClick = (job: Job) => {
		if (job.status === "completed") {
			navigate(`/analyse/${job.id}`);
			window.location.reload();
			setSidebarOpen(false);
		}
	};

	if (loading && jobId) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-black via-gray-700 to-blue-300 flex items-center justify-center">
				<div className="text-white text-2xl">Loading transcription...</div>
			</div>
		);
	}

	if (error || (jobId && !result)) {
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

	const chordProgression = result?.note_groups
		.slice(0, 8)
		.map((g) => g.name.replace(" ", "-"))
		.join(" ~ ");

	return (
		<div className="min-h-screen bg-black">
			<Navbar />
			<div className="flex pt-16">
				{/* Mobile Overlay */}
				{sidebarOpen && (
					<div
						className="fixed inset-0 bg-black/50 z-40 md:hidden"
						onClick={() => setSidebarOpen(false)}
					/>
				)}

				{/* Sidebar */}
				<div
					className={`fixed md:sticky top-16 left-0 h-[calc(100vh-4rem)] w-72 bg-gray-950 border-r border-gray-800 z-50 transform transition-transform duration-300 md:transform-none ${
						sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
					}`}
				>
					<div className="flex flex-col h-full p-4">
						{/* Recents Section */}
						<div className="mt-12 flex-1 overflow-hidden flex flex-col">
							<h3 className="text-gray-400 text-md font-medium mb-3 px-1">
								Recents
							</h3>

							{recentJobs.length === 0 ? (
								<div className="flex-1 flex flex-col items-center justify-center text-center px-4">
									<div className="text-4xl mb-3">🎸</div>
									<p className="text-gray-500 text-sm font-medium">
										No transcriptions yet
									</p>
									<p className="text-gray-600 text-xs mt-1">
										Upload your first audio file to get started
									</p>
								</div>
							) : (
								<div className="flex-1 overflow-y-auto space-y-2 pr-2">
									{recentJobs.map((job) => (
										<button
											key={job.id}
											onClick={() => handleJobClick(job)}
											disabled={job.status !== "completed"}
											className={`w-full text-left p-3 rounded-lg transition-all ${
												job.id === parseInt(jobId || "0")
													? "bg-blue-600/20 border-l-2 border-blue-500"
													: "bg-gray-900 hover:bg-gray-800"
											} ${
												job.status !== "completed"
													? "opacity-50 cursor-not-allowed"
													: "cursor-pointer"
											}`}
										>
											<p className="text-white text-sm font-medium truncate mb-1">
												{job.filename}
											</p>
											<div className="flex items-center justify-between">
												<span
													className={`text-xs px-2 py-0.5 rounded-full border ${getStatusColor(
														job.status,
													)}`}
												>
													{job.status}
												</span>
												<span className="text-xs text-gray-500">#{job.id}</span>
											</div>
										</button>
									))}
								</div>
							)}
						</div>

						{/* Upload Button */}
						<input
							ref={fileInputRef}
							type="file"
							accept=".mp3,.wav,.m4a,.flac,.ogg"
							onChange={handleFileSelect}
							className="hidden"
							disabled={uploading}
						/>

						<button
							onClick={() => fileInputRef.current?.click()}
							disabled={uploading}
							className="w-full mb-10 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
						>
							<span className="text-lg">+</span>
							<span>{uploading ? "Uploading..." : "New Transcription"}</span>
						</button>

						{/* Upload Progress */}
						{uploading && (
							<div className="mt-3">
								<div className="bg-gray-800 rounded-full h-2 overflow-hidden">
									<div
										className="bg-blue-500 h-full transition-all duration-300"
										style={{ width: `${uploadProgress}%` }}
									/>
								</div>
								<p className="text-center mt-2 text-gray-400 text-xs">
									{uploadProgress}%
								</p>
							</div>
						)}
					</div>
				</div>

				{/* Main Content */}
				<div className="flex-1 bg-gradient-to-br bg-gray-800 overflow-auto">
					{/* Mobile Hamburger */}
					<button
						onClick={() => setSidebarOpen(true)}
						className="md:hidden fixed top-20 left-4 z-30 bg-blue-600 text-white p-2 rounded-lg"
					>
						<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
							<path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
						</svg>
					</button>

					{!result ? (
						<div className="flex items-center justify-center h-full p-8">
							<div className="text-center">
								<div className="max-w-7xl text-6xl mb-4">
									<Fretboard notes={[]} currentTime={0} isPlaying={false} />
								</div>
								<h2 className="text-2xl font-bold text-white mb-2">
									No Transcription Selected
								</h2>
								<p className="text-gray-400">
									Upload a new file or select from your recent transcriptions
								</p>
							</div>
						</div>
					) : (
						<div className="p-4 md:p-8">
							<div className="max-w-6xl mx-auto">
								{/* Top Info Bar */}
								<div className="flex items-center justify-between mb-4">
									<select className="bg-black/50 border border-blue-400/30 text-blue-400 px-4 py-2 rounded-lg backdrop-blur-sm">
										<option>6 ♭</option>
									</select>

									<div className="flex items-center gap-2">
										<div className="text-right">
											<p className="text-blue-400 text-lg font-semibold">
												{result.analysis.key_signature !== "Unknown"
													? `Key: ${result.analysis.key_signature}`
													: "Analyzing..."}
											</p>
											<p className="text-blue-300/60 text-xs">
												{result.notes.length} notes •{" "}
												{result.note_groups.length} chords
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
										onLoadedMetadata={(e) =>
											setDuration(e.currentTarget.duration)
										}
										onEnded={() => setIsPlaying(false)}
									/>

									{/* Controls Section */}
									<div className="space-y-4">
										{/* BPM and Speed Controls */}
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
												{/* Playback Speed Control */}
												<button
													onClick={cyclePlaybackSpeed}
													className="text-white hover:text-blue-400 transition-colors bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-lg text-sm font-mono"
													title="Click to cycle playback speed"
												>
													{playbackSpeed}x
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
														<p className="text-gray-500 text-sm mb-1">
															Scale Type
														</p>
														<p className="text-white text-lg font-semibold">
															{result.analysis.scale_type}
														</p>
													</div>
													<div>
														<p className="text-gray-500 text-sm mb-1">
															Confidence
														</p>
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
					)}
				</div>
			</div>
		</div>
	);
}
