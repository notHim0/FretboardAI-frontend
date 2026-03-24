// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import HomePage from "./pages/Homepage";
import PlayerPage from "./pages/Playerpage";
import Navbar from "./components/Navbar";

function App() {
	return (
		<BrowserRouter>
			<Navbar />
			<Routes>
				{/* Landing/Home */}
				<Route path="/" element={<LandingPage />} />

				{/* Song Machine (Your Transcription App) */}
				<Route path="/analyse" element={<HomePage />} />
				<Route path="/analyse/dashboard" element={<Dashboard />} />
				<Route path="/analyse/player/:jobId" element={<PlayerPage />} />

				{/* Redirect old routes */}
				<Route
					path="/dashboard"
					element={<Navigate to="/song-machine/dashboard" replace />}
				/>
				<Route
					path="/player/:jobId"
					element={<Navigate to="/song-machine/player/:jobId" replace />}
				/>

				{/* 404 */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

export default App;
