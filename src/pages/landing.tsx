import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Landing() {
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);

  return (
    <div className="min-h-screen text-white relative overflow-hidden">

      {/* BACKGROUND */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/bg-guitar.png"
          className="w-full h-full object-cover scale-105 blur-sm opacity-80 brightness-110 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-black/70"></div>
      </div>

      {/* ===== NAVBAR (UNCHANGED) ===== */}
      <div className="relative flex items-center px-10 py-4 border-b border-blue-900">

        {/* LEFT */}
        <div className="text-xl font-bold text-blue-400">
          🎸 FretboardAI
        </div>

        {/* CENTER */}
        <div className="absolute left-1/2 transform -translate-x-1/2 flex gap-8 text-gray-300">
          <span className="hover:text-white cursor-pointer">Analyse Song</span>
          <span className="hover:text-white cursor-pointer">Past Transcriptions</span>
        </div>

        {/* RIGHT */}
        <div className="ml-auto flex items-center gap-6">
          <span className="text-gray-300">Support FretboardAI ❤️</span>

          <button
            onClick={() => setAuthMode("login")}
            className="text-blue-400 hover:text-blue-300"
          >
            Login
          </button>
        </div>
      </div>

      {/* ===== HERO SECTION ===== */}
      <div className="flex flex-col items-center justify-center text-center mt-32 px-6">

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
          AI-powered fretboard visualization to help you learn songs faster and smarter.
        </p>

        {/* CTA BOX */}
        <div className="mt-10 flex backdrop-blur-xl rounded-2xl p-2 gap-3">

          {/* GET STARTED */}
         <button
  onClick={() => setAuthMode("register")}
  className="px-7 py-3 rounded-xl bg-white text-black font-medium shadow-lg transition-all duration-300 hover:bg-black hover:text-white"
>
  Get Started
</button>

          {/* LEARN */}
          <button className="px-7 py-3 rounded-xl text-gray-300 transition-all duration-300 hover:bg-black hover:text-white">
            Learn
          </button>

        </div>

      </div> {/* ✅ FIXED (hero properly closed) */}

      {/* ===== LOGIN / REGISTER MODAL ===== */}
      <AnimatePresence>
  {authMode && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
    >

      <motion.div
        initial={{ scale: 0.7, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.7, opacity: 0, y: 50 }}
        transition={{ type: "spring", stiffness: 120 }}
        className="w-[90%] max-w-md bg-[#0f172a]/90 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6 relative shadow-xl shadow-blue-900/20"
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
              className="p-3 rounded-lg bg-[#020617]/70 border border-blue-500/20 focus:border-blue-400 outline-none"
            />
          )}

          <input
            type="email"
            placeholder="Email"
            className="p-3 rounded-lg bg-[#020617]/70 border border-blue-500/20 focus:border-blue-400 outline-none"
          />

          <input
            type="password"
            placeholder="Password"
            className="p-3 rounded-lg bg-[#020617]/70 border border-blue-500/20 focus:border-blue-400 outline-none"
          />

          <button className="mt-2 py-3 rounded-lg bg-blue-600/80 hover:bg-blue-500 transition">
            {authMode === "login" ? "Login" : "Register"}
          </button>

          {/* SWITCH */}
          <p className="text-center text-sm text-gray-400">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}{" "}
            <span
              className="text-blue-400 cursor-pointer"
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