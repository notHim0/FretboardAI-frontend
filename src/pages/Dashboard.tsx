// src/pages/Dashboard.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listJobs, deleteJob } from "../services/api";
import type { Job } from "../types";

export default function Dashboard() {
	const navigate = useNavigate();
	const [jobs, setJobs] = useState<Job[]>([]);
	const [loading, setLoading] = useState(true);
	const [deleting, setDeleting] = useState<number | null>(null);

	useEffect(() => {
		loadJobs();
	}, []);

	const loadJobs = async () => {
		try {
			const response = await listJobs(50, 0);
			setJobs(response.jobs || []);
		} catch (error) {
			console.error("Failed to load jobs:", error);
		} finally {
			setLoading(false);
		}
	};

	const handleDelete = async (jobId: number) => {
		if (!confirm("Delete this transcription?")) return;

		try {
			setDeleting(jobId);
			await deleteJob(jobId);
			setJobs(jobs.filter((j) => j.id !== jobId));
		} catch (error) {
			alert("Failed to delete");
		} finally {
			setDeleting(null);
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "completed":
				return "bg-green-100 text-green-800";
			case "processing":
				return "bg-blue-100 text-blue-800";
			case "failed":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "completed":
				return "✓";
			case "processing":
				return "⏳";
			case "failed":
				return "✗";
			default:
				return "○";
		}
	};

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-white text-2xl">Loading...</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen p-8 bg-gradient-to-br from-black via-gray-700 to-blue-300">
			<div className="max-w-6xl mx-auto">
				{/* Header */}
				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-4xl font-bold text-white mb-2">
							📚 My Transcriptions
						</h1>
						<p className="text-white/80">
							All your guitar transcriptions in one place
						</p>
					</div>
					<button
						onClick={() => navigate("/")}
						className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
					>
						← Back to Upload
					</button>
				</div>

				{/* Job List */}
				{jobs.length === 0 ? (
					<div className="bg-white shadow-xl rounded-3xl p-16 text-center">
						<div className="text-6xl mb-4">🎸</div>
						<h3 className="text-2xl font-bold text-gray-800 mb-2">
							No transcriptions yet
						</h3>
						<p className="text-gray-600 mb-6">
							Upload your first audio file to get started
						</p>
						<button
							onClick={() => navigate("/")}
							className="bg-blue-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors"
						>
							Upload Audio
						</button>
					</div>
				) : (
					<div className="grid gap-4">
						{jobs.map((job) => (
							<div
								key={job.id}
								className="bg-white rounded-2xl p-6 hover:shadow-xl transition-shadow"
							>
								<div className="flex items-center justify-between">
									<div className="flex-1">
										<div className="flex items-center gap-4 mb-2">
											<h3 className="text-xl font-bold text-gray-800">
												{job.filename}
											</h3>
											<span
												className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(job.status)}`}
											>
												{getStatusIcon(job.status)} {job.status}
											</span>
										</div>
										<div className="flex items-center gap-6 text-sm text-gray-600">
											<span>Job #{job.id}</span>
											<span>
												Created: {new Date(job.created_at).toLocaleString()}
											</span>
											{job.completed_at && (
												<span>
													Completed:{" "}
													{new Date(job.completed_at).toLocaleString()}
												</span>
											)}
										</div>
										{job.error_message && (
											<p className="mt-2 text-red-600 text-sm">
												{job.error_message}
											</p>
										)}
									</div>

									<div className="flex items-center gap-3">
										{job.status === "completed" && (
											<button
												onClick={() => navigate(`/player/${job.id}`)}
												className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition-colors"
											>
												🎵 View
											</button>
										)}
										<button
											onClick={() => handleDelete(job.id)}
											disabled={deleting === job.id}
											className="bg-red-50 text-red-600 px-4 py-3 rounded-xl font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
										>
											{deleting === job.id ? "..." : "🗑️"}
										</button>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
