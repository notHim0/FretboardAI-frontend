// src/components/Fretboard.tsx
import { useEffect, useState } from "react";
import type { Note } from "../types";

interface Props {
	notes: Note[];
	currentTime: number;
	isPlaying: boolean;
}

const STRING_NAMES = ["E", "B", "G", "D", "A", "E"];
const FRET_NUMBERS = [3, 5, 7, 9, 12, 15];

// Convert MIDI note number to note name
const MIDI_TO_NOTE = [
	"C",
	"C#",
	"D",
	"Eb",
	"E",
	"F",
	"F#",
	"G",
	"Ab",
	"A",
	"Bb",
	"B",
];
const getNoteNameFromMidi = (pitch: number): string => {
	return MIDI_TO_NOTE[pitch % 12];
};

export default function Fretboard({ notes, currentTime, isPlaying }: Props) {
	const [activeNotes, setActiveNotes] = useState<Note[]>([]);

	useEffect(() => {
		if (!isPlaying) return;

		const active = notes.filter(
			(note) =>
				currentTime >= note.time && currentTime <= note.time + note.duration,
		);

		setActiveNotes(active);
	}, [currentTime, notes, isPlaying]);

	return (
		<div className="bg-black border border-blue-400/20 rounded-2xl p-6">
			{/* String Lines with Notes */}
			<div className="space-y-8">
				{[1, 2, 3, 4, 5, 6].map((string) => (
					<div key={string} className="relative flex items-center gap-4">
						{/* String Label */}
						<span className="text-gray-500 font-mono text-sm w-4">
							{STRING_NAMES[string - 1]}
						</span>

						{/* Fretboard Line */}
						<div className="flex-1 relative h-1 bg-gray-800 rounded-full">
							{/* Fret Dividers */}
							{Array.from({ length: 25 }).map((_, fret) => (
								<div
									key={fret}
									className="absolute w-px h-8 bg-gray-700 -top-3.5"
									style={{ left: `${(fret / 24) * 100}%` }}
								/>
							))}

							{/* Active Notes - WITH NOTE NAMES IN CIRCLES */}
							{activeNotes
								.filter((note) => note.string === string)
								.map((note, i) => (
									<div
										key={`${note.id}-${i}`}
										className="absolute -top-3.5 flex items-center justify-center"
										style={{ left: `${(note.fret / 24) * 100}%` }}
									>
										<div className="w-9 h-9 rounded-full border-2 border-blue-300 bg-blue-500/30 backdrop-blur-sm flex items-center justify-center">
											<span className="text-white font-bold text-xs">
												{getNoteNameFromMidi(note.pitch)}
											</span>
										</div>
									</div>
								))}

							{/* All Note Dots (hollow circles - smaller) */}
							{notes
								.filter((note) => note.string === string)
								.map((note, i) => {
									const isActive = activeNotes.some((an) => an.id === note.id);
									if (isActive) return null;

									return (
										<div
											key={`dot-${note.id}-${i}`}
											className="absolute w-3 h-3 border border-gray-600 rounded-full -top-1 opacity-40"
											style={{ left: `${(note.fret / 24) * 100}%` }}
										/>
									);
								})}
						</div>
					</div>
				))}
			</div>

			{/* Fret Numbers */}
			<div className="flex justify-around mt-4 px-6 text-gray-600 text-xs font-mono">
				{FRET_NUMBERS.map((fret) => (
					<span key={fret}>{fret}</span>
				))}
			</div>
		</div>
	);
}
