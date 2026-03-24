// src/pages/LandingPage.tsx
import { Link } from "react-router-dom";

export default function LandingPage() {
	const machines = [
		{
			title: "Music Theory",
			description:
				"Cover all the basic music theory required for a intermediate guitar playing.",
			helpful: [
				"A guitar you can practice on.",
				"A pen and paper for note taking.",
			],
			path: "/	transcribe", // Or your specific path
		},
		{
			title: "Fretboard Visualizer",
			description:
				"Visualize AI-generated tabs on an interactive fretboard with real-time note tracking and theory insights.",
			helpful: [
				"Understanding of frets and notes",
				"Familiarity with standard guitar tuning (E2-E6)",
			],
			path: "/analyse", // Or your specific path
		},
	];

	return (
		<div className="min-h-screen bg-black">
			<div className="max-w-7xl mx-auto px-4 py-16">
				{/* Header */}
				<div className="text-center mb-16">
					<h1 className="text-5xl font-bold text-white mb-4">
						Quinn Fetrow's Guitar Machines
					</h1>
					<p className="text-xl text-gray-400">
						Welcome! This is a passion project I built to help me play guitar.
						Maybe it can help you too!
					</p>
				</div>

				{/* Machine Cards */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					{machines.map((machine) => (
						<Link
							key={machine.path}
							to={machine.path}
							className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover:border-gray-700 transition-all hover:scale-105"
						>
							<h2 className="text-2xl font-bold text-white mb-4">
								{machine.title}
							</h2>
							<p className="text-gray-400 mb-6">{machine.description}</p>

							<div className="space-y-3">
								<p className="text-white font-semibold">Helpful to have:</p>
								<ul className="space-y-2">
									{machine.helpful.map((item, i) => (
										<li
											key={i}
											className="text-gray-400 text-sm flex items-start gap-2"
										>
											<span className="text-green-500 mt-1">•</span>
											<span>{item}</span>
										</li>
									))}
								</ul>
							</div>
						</Link>
					))}
				</div>
			</div>
		</div>
	);
}
