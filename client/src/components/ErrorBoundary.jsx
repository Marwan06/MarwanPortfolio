import { Component } from 'react';
import { RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="not-found-page" role="alert">
        <div className="not-found-card">
          <span className="eyebrow">UNEXPECTED ERROR</span>
          <h1>Something went wrong<span>.</span></h1>
          <p>The page could not finish loading. Please try again or reload the page.</p>
          <button className="btn btn-primary" onClick={this.handleReload}>
            <RotateCcw size={16} /> Reload page
          </button>
        </div>
      </main>
    );
  }
}
