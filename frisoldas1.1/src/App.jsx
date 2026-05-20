import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
// Add page imports here
import Home from './pages/Home';
import Consultar from './pages/Consultar';
import Promocoes from './pages/Promocoes';
import Pintura from './pages/Pintura';
import MinhaConta from './pages/MinhaConta';
import Painel from './pages/Painel';
import Avaliar from './pages/Avaliar';
import { Navigate } from 'react-router-dom';

const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center frisoldas-gradient">
        <div className="text-center">
          <img
            src="https://www.frisoldas.com.br/wp-content/uploads/2025/06/NOVA-LOGO-SEM-FUNDO-1.png.webp"
            alt="Frisoldas"
            className="h-16 object-contain brightness-0 invert mx-auto mb-4"
            onError={(e) => { e.target.style.display='none'; }}
          />
          <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/consultar" element={<Consultar />} />
      <Route path="/promocoes" element={<Promocoes />} />
      <Route path="/pintura" element={<Pintura />} />
      <Route path="/minha-conta" element={<MinhaConta />} />
      <Route path="/painel" element={<Painel />} />
      <Route path="/avaliar/:token" element={<Avaliar />} />
      <Route path="/admin" element={<Navigate to="/painel" replace />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App