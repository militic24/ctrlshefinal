import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

function CtrlSheEasterEgg() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        setShow(true);

        setTimeout(() => {
          setShow(false);
        }, 4500);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!show) return null;

  const confetti = Array.from({ length: 34 });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm overflow-hidden">
      {confetti.map((_, i) => (
        <span
          key={i}
          className="absolute top-[-20px] text-2xl animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 1.2}s`,
            animationDuration: `${2.6 + Math.random() * 1.8}s`,
          }}
        >
          {["🎉", "✨", "💗", "🌟", "🔴"][i % 5]}
        </span>
      ))}

      <div className="bg-white rounded-3xl shadow-2xl px-14 py-11 text-center border border-red-100 animate-pop">
        <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-red-50 flex items-center justify-center text-red-600 animate-bounce">
          <Sparkles size={42} />
        </div>

        <p className="text-sm font-black text-red-600 uppercase tracking-[0.35em]">
          Made by
        </p>

        <h1 className="text-6xl font-black text-gray-900 mt-2">
          Ctrl + SHE
        </h1>

        <p className="text-gray-500 mt-4">
          From churn risk to smart action.
        </p>

        <p className="text-xs text-red-400 font-bold mt-3 uppercase tracking-widest">
        </p>
      </div>
    </div>
  );
}

export default CtrlSheEasterEgg;