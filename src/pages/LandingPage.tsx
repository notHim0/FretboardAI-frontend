import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

export default function LandingPage() {
	const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);

	return (
		<div className="min-h-screen text-white relative overflow-hidden">
			{/* BACKGROUND */}
			<div className="absolute inset-0 -z-10">
				<img
					src="/bg-guitar.png"
					alt="Guitar background"
					className="w-full h-full object-cover scale-105 blur-sm opacity-80 brightness-110 contrast-110"
				/>
				<div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-black/70"></div>
			</div>

			{/* HERO SECTION */}
			<div className="flex flex-col items-center justify-center text-center mt-52 px-6">
				<motion.h1
					initial={{ opacity: 0, y: 40 }}
					animate={{ opacity: 1, y: 0 }}
					className="text-5xl md:text-6xl font-semibold tracking-tight leading-tight"
				>
					Turn Any <span className="text-blue-400">Song</span>
					<br />
					into Guitar Tabs
					<br />
					using <span className="text-blue-400">AI</span>
				</motion.h1>

				<p className="text-gray-400 mt-6 max-w-xl text-lg leading-relaxed">
					AI-powered fretboard visualization to help you learn songs faster and
					smarter.
				</p>

				{/* CTA BOX */}
				<div className="mt-10 flex gap-4">
					{/* GET STARTED */}
					<button
						onClick={() => setAuthMode("register")}
						className="px-7 py-3 rounded-xl font-medium backdrop-blur-xl border border-white/20 transition-all duration-300 hover:scale-110 hover:bg-white hover:text-black"
					>
						Register
					</button>

					{/* LEARN  */}
					<Link to="/analyse">
						<button className="px-7 py-3 bg-white rounded-xl text-black font-medium transition-all duration-300 hover:text-white hover:backdrop-blur-xl hover:bg-blue-400  hover:scale-110">
							Start Analysing
						</button>
					</Link>
				</div>
			</div>

			{/* LOGIN / REGISTER MODAL */}
			<AnimatePresence>
				{authMode && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
						onClick={() => setAuthMode(null)}
					>
						<motion.div
							initial={{ scale: 0.7, opacity: 0, y: 50 }}
							animate={{ scale: 1, opacity: 1, y: 0 }}
							exit={{ scale: 0.7, opacity: 0, y: 50 }}
							transition={{ type: "spring", stiffness: 120 }}
							className="w-[90%] max-w-md bg-[#0f172a]/90 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6 relative shadow-xl shadow-blue-900/20"
							onClick={(e) => e.stopPropagation()}
						>
							{/* CLOSE */}
							<button
								onClick={() => setAuthMode(null)}
								className="absolute top-3 right-4 text-gray-400 hover:text-white text-xl"
							>
								✕
							</button>

							{/* TITLE */}
							<h2 className="text-2xl font-semibold tracking-tight text-center mb-6 text-blue-300">
								{authMode === "login" ? "Login" : "Register"}
							</h2>

							{/* FORM */}
							<div className="flex flex-col gap-4">
								{authMode === "register" && (
									<input
										type="text"
										placeholder="Full Name"
										className="p-3 rounded-lg bg-[#020617]/70 border border-blue-500/20 focus:border-blue-400 outline-none text-white"
									/>
								)}

								<input
									type="email"
									placeholder="Email"
									className="p-3 rounded-lg bg-[#020617]/70 border border-blue-500/20 focus:border-blue-400 outline-none text-white"
								/>

								<input
									type="password"
									placeholder="Password"
									className="p-3 rounded-lg bg-[#020617]/70 border border-blue-500/20 focus:border-blue-400 outline-none text-white"
								/>

								<button className="mt-2 py-3 rounded-lg bg-blue-600/80 hover:bg-blue-500 transition font-medium">
									{authMode === "login" ? "Login" : "Register"}
								</button>

								{/* SWITCH */}
								<p className="text-center text-sm text-gray-400">
									{authMode === "login"
										? "Don't have an account?"
										: "Already have an account?"}{" "}
									<span
										className="text-blue-400 cursor-pointer hover:text-blue-300"
										onClick={() =>
											setAuthMode(authMode === "login" ? "register" : "login")
										}
									>
										{authMode === "login" ? "Register" : "Login"}
									</span>
								</p>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
