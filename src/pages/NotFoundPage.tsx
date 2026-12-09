import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="not-found-page">
      <div className="not-found-content">
        <p className="not-found-code">404</p>
        <h2 className="not-found-title">Página no encontrada</h2>
        <p className="not-found-desc">La ruta que buscás no existe en el simulador.</p>
        <Link to="/" className="not-found-back">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
