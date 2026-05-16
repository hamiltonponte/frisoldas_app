export default function FrisHeader({ title, subtitle, showLogo = true }) {
  return (
    <div className="frisoldas-gradient text-white px-4 pt-12 pb-6">
      {showLogo && (
        <div className="flex items-center gap-3 mb-3">
          <img
            src="https://www.frisoldas.com.br/wp-content/uploads/2025/06/NOVA-LOGO-SEM-FUNDO-1.png.webp"
            alt="Frisoldas"
            className="h-10 object-contain brightness-0 invert"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div style={{display:'none'}} className="items-center">
            <span className="text-white font-black text-2xl tracking-tight">FRISOLDAS</span>
          </div>
        </div>
      )}
      {title && <h1 className="text-2xl font-bold">{title}</h1>}
      {subtitle && <p className="text-blue-200 text-sm mt-1">{subtitle}</p>}
    </div>
  );
}