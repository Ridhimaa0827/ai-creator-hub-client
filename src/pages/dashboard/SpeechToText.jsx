import { useState, useRef } from "react";
import { FaMicrophone, FaStop, FaCopy, FaCheck } from "react-icons/fa";

export default function SpeechToText() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");

  const handleToggle = () => {
  console.log("HANDLE TOGGLE STARTED");

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  console.log("SpeechRecognition:", SpeechRecognition);

  if (!SpeechRecognition) {
    console.log("Speech Recognition NOT SUPPORTED");
    setError("Speech recognition is not supported in this browser.");
    return;
  }

  console.log("CREATING RECOGNITION");

    setError("");
    setInterimTranscript("");

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setError("");
    };

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += text + " ";
        } else {
          interimText += text;
        }
      }

      if (finalText.trim()) {
        finalTranscriptRef.current += finalText;

        setTranscript(finalTranscriptRef.current.trim());
      }

      setInterimTranscript(interimText);
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);

      if (event.error === "not-allowed") {
        setError(
          "Microphone permission denied. Allow microphone access in Chrome.",
        );
      } else if (event.error === "no-speech") {
        setError("No speech detected. Please speak clearly and try again.");
      } else if (event.error === "network") {
        setError(
          "Speech recognition network error. Check your internet connection.",
        );
      } else if (event.error !== "aborted") {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err) {
      console.error("Recognition Start Error:", err);
      setListening(false);
      setError("Unable to start speech recognition. Please try again.");
    }
  };

  const handleCopy = async () => {
    if (!transcript) return;

    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);

      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Copy failed:", err);
      setError("Unable to copy transcript.");
    }
  };

  const handleClear = () => {
    if (listening) {
      recognitionRef.current?.stop();
    }

    finalTranscriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");
    setError("");
    setCopied(false);
  };

  return (
    <div className="flex h-[calc(100vh-120px)] flex-col rounded-3xl border border-white/10 bg-white/5">
      <div className="flex items-center gap-3 border-b border-white/10 p-6">
        <FaMicrophone className="text-3xl text-cyan-400" />

        <div>
          <h2 className="text-2xl font-bold text-white">Speech to Text</h2>
          <p className="text-slate-400">
            Speak and get an instant text transcript
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 border-b border-white/10 p-10">
        <button
          type="button"
          onClick={() => {
            console.log("MIC BUTTON CLICKED");
            handleToggle();
          }}
          className={`relative z-[999] pointer-events-auto flex h-24 w-24 cursor-pointer items-center justify-center rounded-full text-3xl text-white transition ${
            listening
              ? "animate-pulse bg-red-500 shadow-[0_0_35px_rgba(239,68,68,.5)]"
              : "bg-gradient-to-r from-cyan-400 to-violet-500 hover:scale-105"
          }`}
        >
          {listening ? <FaStop /> : <FaMicrophone />}
        </button>

        <p className="text-slate-400">
          {listening ? "Listening... tap to stop" : "Tap to start speaking"}
        </p>

        {error && (
          <p className="max-w-lg text-center text-sm text-red-400">{error}</p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        {!transcript && !interimTranscript ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-500">
            <FaMicrophone className="mb-4 text-5xl" />
            <p>Your transcript will appear here</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#0b0f1a] p-6">
            <p className="whitespace-pre-wrap text-white">
              {transcript}{" "}
              <span className="text-slate-400">{interimTranscript}</span>
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!transcript}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-cyan-400 transition hover:bg-white/10 disabled:opacity-40"
              >
                {copied ? <FaCheck /> : <FaCopy />}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-400 transition hover:bg-white/10"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
