// src/components/Navbar.tsx
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
	const location = useLocation();

	const isActive = (path: string) => {
		return location.pathname === path || location.pathname.startsWith(path);
	};

	return (
		<nav className="min-w-full z-10 fixed bg-transparent ">
			<div className="px-6">
				<div className="flex items-center justify-between h-16">
					{/* Left: Logo + Analyse Song */}
					<div className="flex items-center gap-6">
						{/* Logo */}
						<Link to="/" className="flex items-center gap-3">
							<span className="text-blue-500 font-bold text-2xl">
								FretboardAI
							</span>
						</Link>

						{/* Analyse Song Button
						<Link
							to="/analyse"
							className={`px-2 py-2 rounded-lg font-medium text-lg transition-colors ${
								isActive("/analyse")
									? "bg-transparent text-white hover:bg-white/80 hover:text-black"
									: "text-gray-400 hover:text-white hover:bg-gray-800"
							}`}
						>
							Analyse Song
						</Link> */}
					</div>

					{/* Right: Support Button */}
					<a
						href="https://github.com/nothim0"
						target="_blank"
						rel="noopener noreferrer"
						className="text-white hover:text-green-400 transition-colors"
					>
						Contribute to FretboardAI <span className="ml-1">❤️</span>
					</a>
				</div>
			</div>
		</nav>
	);
}
