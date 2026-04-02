// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import PlayerPage from "./pages/Playerpage";
import Navbar from "./components/Navbar";

function App() {
	return (
		<BrowserRouter>
			<Navbar />
			<div className="">
				<Routes>
					{/* Landing/Home */}
					<Route path="/" element={<LandingPage />} />

					{/* Song Machine (Your Transcription App) */}
					<Route path="/analyse" element={<PlayerPage />} />

					<Route path="/analyse/:jobId" element={<PlayerPage />} />

					{/* 404 */}
					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</div>
		</BrowserRouter>
	);
}

export default App;
