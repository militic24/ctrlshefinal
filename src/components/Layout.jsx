import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, BarChart3, LogOut } from "lucide-react";
import CtrlSheEasterEgg from "./CtrlSheEasterEgg";

function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("arca_login");
    navigate("/");
  };

  const itemClass = (path) => {
    const isActive = location.pathname === path;
    return `group flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
      isActive
        ? "bg-red-50/80 text-red-700 shadow-[inset_4px_0_0_0_#dc2626]"
        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
    }`;
  };

  const iconClass = (path) => {
    const isActive = location.pathname === path;
    return `transition-colors duration-300 ${
      isActive ? "text-red-600" : "text-gray-400 group-hover:text-gray-600"
    }`;
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-gray-900">
      <CtrlSheEasterEgg />

      <aside className="w-72 bg-white border-r border-gray-100 px-6 py-8 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <div className="flex flex-col items-center justify-center mb-10">
  <img
    src="/arca_logo.png"
    alt="Arca Continental"
    className="w-32 object-contain"
  />
</div>

        <div className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-4 pl-2">
          Plataforma
        </div>

        <nav className="flex flex-col gap-1.5 mb-8">
          <Link to="/dashboards" className={itemClass("/dashboards")}>
            <BarChart3 size={18} className={iconClass("/dashboards")} />
            Dashboard General
          </Link>

          <Link to="/home" className={itemClass("/home")}>
            <Home size={18} className={iconClass("/home")} />
            Gestión Comercial
          </Link>
        </nav>

        <button
          onClick={logout}
          className="mt-auto group flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-300"
        >
          <LogOut
            size={18}
            className="text-gray-400 group-hover:text-red-500 transition-colors"
          />
          Cerrar sesión
        </button>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 flex-shrink-0 border-b border-gray-100 bg-white/50 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-xs font-semibold text-gray-500 tracking-widest uppercase">
              Ctrl + She
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-semibold text-gray-900">
                Demo User
              </div>
              <div className="text-xs text-gray-500">arca@demo.com</div>
            </div>

            <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 font-bold text-sm">
              D
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 animate-fade-in">
          <div className="max-w-7xl mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
}

export default Layout;