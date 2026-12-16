import { Link } from 'react-router-dom';

export default function PageNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-muted-foreground mb-6">Página no encontrada</p>
      <Link to="/" className="underline">
        Volver al inicio
      </Link>
    </div>
  );
}
