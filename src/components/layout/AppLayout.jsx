import { Link, useLocation } from "react-router-dom";
import { Home, Tag, Paintbrush, ShoppingBag, User } from "lucide-react";
// eslint-disable-next-line no-unused-vars

const navItems = [
  { path: "/", icon: Home, label: "Início" },
  { path: "/promocoes", icon: Tag, label: "Promoções" },
  { path: "/pintura", icon: Paintbrush, label: "Pintura" },
  { path: "/consultar", icon: ShoppingBag, label: "Consultar" },
  { path: "/minha-conta", icon: User, label: "Minha Conta" },
];

export default function AppLayout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {children}
      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex items-center justify-around px-2 py-2 max-w-md mx-auto">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                  active
                    ? "text-frisblue"
                    : "text-gray-400 hover:text-frisblue"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "stroke-2" : "stroke-1.5"}`} />
                <span className={`text-[10px] font-medium ${active ? "font-bold" : ""}`}>
                  {label}
                </span>
                {active && (
                  <div className="w-1 h-1 rounded-full bg-frisblue mt-0.5" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}