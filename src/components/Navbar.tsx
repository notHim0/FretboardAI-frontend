import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
	const location = useLocation();

	const isActive = (path: string) => {
		return location.pathname === path || location.pathname.startsWith(path);
	};

	return (
		<nav className="min-w-full bg-black border-b border-blue-900">
			<div className="max-w-7xl mx-auto px-4">
				<div className="flex items-center justify-between h-16">
					{/* Logo */}
					<Link to="/" className="flex items-center gap-3">
						<span className="text-2xl">🎸</span>
						<span className="text-blue-500 font-bold text-2xl">
							FretboardAI
						</span>
					</Link>

					{/* Navigation Links */}
					<div className="flex items-center gap-1">
						<Link
							to="/analyse"
							className={`px-4 py-2 rounded-lg font-medium text-lg transition-colors ${
								isActive("/song-machine")
									? "bg-white text-black"
									: "text-gray-400 hover:text-white hover:bg-gray-800"
							}`}
						>
							Analyse Song
						</Link>
						<Link
							to="/analyse/dashboard"
							className={`px-4 py-2 rounded-lg font-medium text-lg transition-colors ${
								isActive("/song-machine")
									? "bg-white text-black"
									: "text-gray-400 hover:text-white hover:bg-gray-800"
							}`}
						>
							Past Transcriptions
						</Link>
					</div>

					{/* Right Side Actions */}
					<div className="flex items-center gap-4">
						<a
							href="https://github.com/yourusername/fretboardai"
							target="_blank"
							rel="noopener noreferrer"
							className="text-white hover:text-green-400 transition-colors"
						>
							Support FretboardAI <span className="ml-1">❤️</span>
						</a>
					</div>
				</div>
			</div>
		</nav>
	);
}
