import { ArrowLeft, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <main className="not-found-page">
    <div className="not-found-card">
      <div className="not-found-icon"><Terminal size={22} /></div>
      <span className="eyebrow">ERROR 404</span>
      <h1>Page not found<span>.</span></h1>
      <p>The page you’re looking for doesn’t exist or may have moved. Let’s get you back to the portfolio.</p>
      <Link className="btn btn-primary" to="/"><ArrowLeft size={16} /> Back to portfolio</Link>
    </div>
  </main>;
}
