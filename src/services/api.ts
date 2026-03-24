// src/services/api.ts
import axios from "axios";
import type {
	UploadResponse,
	JobStatus,
	TranscriptionResult,
	JobListResponse,
} from "../types";

const api = axios.create({
	baseURL: "/api",
	headers: {
		"Content-Type": "application/json",
	},
});

export const uploadAudio = async (file: File): Promise<UploadResponse> => {
	const formData = new FormData();
	formData.append("file", file);

	const { data } = await axios.post("/api/upload", formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});

	return data;
};

export const getJobStatus = async (jobId: number): Promise<JobStatus> => {
	const { data } = await api.get(`/jobs/${jobId}/status`);
	return data;
};

export const getJobResult = async (
	jobId: number,
): Promise<TranscriptionResult> => {
	const { data } = await api.get(`/jobs/${jobId}/result`);
	return data;
};

export const listJobs = async (
	limit = 10,
	offset = 0,
): Promise<JobListResponse> => {
	const { data } = await api.get(`/jobs?limit=${limit}&offset=${offset}`);
	return data;
};

export const deleteJob = async (jobId: number): Promise<void> => {
	await api.delete(`/jobs/${jobId}`);
};

// Poll job status until completed or failed
export const pollJobStatus = async (
	jobId: number,
	onUpdate: (status: JobStatus) => void,
	interval = 2000,
): Promise<JobStatus> => {
	return new Promise((resolve, reject) => {
		const poll = setInterval(async () => {
			try {
				const status = await getJobStatus(jobId);
				onUpdate(status);

				if (status.status === "completed" || status.status === "failed") {
					clearInterval(poll);
					resolve(status);
				}
			} catch (error) {
				clearInterval(poll);
				reject(error);
			}
		}, interval);
	});
};
