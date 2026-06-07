import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width, height;
    let particles = [];
    let animationFrameId;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", resize);
    resize();

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.color = "rgba(220, 38, 38, 0.8)";
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
      }
    }

    const initParticles = () => {
      particles = [];
      const numParticles = Math.min(Math.floor((width * height) / 10000), 150);
      for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
      }
    };
    initParticles();

    const animate = () => {
      // Clear with slight trail effect
      ctx.fillStyle = "rgba(10, 5, 10, 0.2)";
      ctx.fillRect(0, 0, width, height);
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        // Connect particles
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(220, 38, 38, ${0.2 - dist / 600})`;
            ctx.lineWidth = 1;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const login = (e) => {
    e.preventDefault();
    localStorage.setItem("arca_login", "true");
    navigate("/dashboards");
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a050a]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-0 opacity-80"
      />
      
      <div className="relative z-10 w-full md:w-[600px] ml-auto min-h-screen bg-[#050505]/70 backdrop-blur-3xl border-l border-white/5 flex flex-col justify-center px-12 sm:px-20 shadow-[0_0_150px_rgba(0,0,0,0.9)] animate-fade-in">
        
        <div className="mb-16">
          <img src="/arca_logo.png" alt="Arca" className="w-32 mb-10 drop-shadow-lg" />
          <h1 className="text-4xl font-light text-white tracking-tight mb-3">
            Welcome to <br />
            <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700">Churn Risk Radar</span>
          </h1>
          <p className="text-gray-400 text-sm font-medium tracking-wide">
            Plataforma ejecutiva de inteligencia de clientes
          </p>
        </div>

        <form onSubmit={login} className="space-y-10">
          <div className="relative group">
            <input
              type="email"
              defaultValue="arca@demo.com"
              required
              className="w-full bg-transparent border-b border-white/20 py-3 text-white text-lg font-light focus:border-red-500 transition-colors outline-none peer"
              placeholder=" "
            />
            <label className="absolute left-0 top-3 text-gray-500 text-lg font-light pointer-events-none transition-all peer-focus:-top-6 peer-focus:text-xs peer-focus:text-red-500 peer-focus:font-bold peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-6 peer-valid:text-xs peer-valid:text-gray-500 peer-valid:font-bold peer-valid:uppercase peer-valid:tracking-widest">
              Correo Electrónico
            </label>
          </div>

          <div className="relative group">
            <input
              type="password"
              defaultValue="1234"
              required
              className="w-full bg-transparent border-b border-white/20 py-3 text-white text-lg font-light focus:border-red-500 transition-colors outline-none peer"
              placeholder=" "
            />
            <label className="absolute left-0 top-3 text-gray-500 text-lg font-light pointer-events-none transition-all peer-focus:-top-6 peer-focus:text-xs peer-focus:text-red-500 peer-focus:font-bold peer-focus:uppercase peer-focus:tracking-widest peer-valid:-top-6 peer-valid:text-xs peer-valid:text-gray-500 peer-valid:font-bold peer-valid:uppercase peer-valid:tracking-widest">
              Contraseña
            </label>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              className="w-full relative overflow-hidden group bg-white text-black py-4 font-bold text-sm uppercase tracking-[0.2em] transition-all hover:bg-red-600 hover:text-white"
            >
              <span className="relative z-10">Acceder al Radar</span>
              <div className="absolute inset-0 h-full w-0 bg-red-600 transition-all duration-300 ease-out group-hover:w-full z-0"></div>
            </button>
          </div>
        </form>

        <div className="absolute bottom-8 left-12 right-12 text-center border-t border-white/10 pt-6">
          <p className="text-[10px] text-gray-600 uppercase tracking-widest">
            © 2026 Arca Continental. Acceso Restringido.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;