// Types matching the Go backend models

export interface Note {
	id: number;
	analysis_id: number;
	time: number; // Seconds from start
	pitch: number; // MIDI note number (0-127)
	duration: number; // Seconds
	fret: number; // 0-24
	string: number; // 1-6 (1 = high E, 6 = low E)
	confidence: number; // 0-1
	technique: string; // 'normal', 'hammer_on', 'pull_off', 'slide', 'bend', etc.
	attack: string; // 'pick', 'finger', 'slap', 'tap'
	dynamics: string; // 'soft', 'medium', 'loud'
	group_id?: number;
}

export interface NoteGroup {
	id: number;
	analysis_id: number;
	time: number;
	duration: number;
	group_type: "chord" | "arpeggio" | "double_stop" | "power_chord";
	name: string; // E.g., "C Major", "A Minor", "G5"
	notes: Note[];
	confidence: number;
	playing_style: "fingerpicking" | "strumming";
}

export interface Analysis {
	id: number;
	job_id: number;
	key_signature: string; // E.g., "C", "Am", "F#"
	scale_type: string; // E.g., "Major", "Minor", "Pentatonic"
	explanation: string; // Music theory breakdown from LLM
	confidence: number;
	created_at: string;
}

export interface Job {
	id: number;
	filename: string;
	status: "pending" | "processing" | "completed" | "failed";
	created_at: string;
	completed_at?: string;
	error_message?: string;
}

export interface TranscriptionResult {
	job_id: number;
	status: string;
	analysis: Analysis;
	notes: Note[];
	note_groups: NoteGroup[];
	audio_url: string; // Path to guitar stem WAV
}

export interface UploadResponse {
	job_id: number;
	status: string;
	message?: string;
}

export interface JobStatus {
	job_id: number;
	status: string;
	progress?: number;
}

export interface JobListResponse {
	jobs: Job[];
	total: number;
	limit: number;
	offset: number;
}

// UI-specific types

export interface FretPosition {
	fret: number;
	string: number;
	note: Note;
}

export interface PlaybackState {
	isPlaying: boolean;
	currentTime: number;
	duration: number;
	speed: number;
	volume: number;
}

export interface FretboardConfig {
	numStrings: number;
	numFrets: number;
	tuning: number[]; // MIDI note numbers for open strings
	orientation: "horizontal" | "vertical";
	leftHanded: boolean;
}
