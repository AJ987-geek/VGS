import React from 'react';

export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="max-w-md mx-auto p-6 space-y-4" role="alert">
        <h1 className="text-xl font-bold">This page couldn't be displayed</h1>
        <p>Reload the page to try again.</p>
        <button className="bg-lime text-ink rounded-xl px-4 py-3" onClick={() => window.location.reload()}>
          Reload page
        </button>
        <a className="inline-block px-4 py-3 underline" href="/">Admin home</a>
      </main>
    );
  }
}
