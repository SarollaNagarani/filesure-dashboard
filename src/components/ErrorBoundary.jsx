import { Component } from 'react';

// Shows a message instead of a blank page if a component crashes.
// React only supports this as a class component.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="state" role="alert">
        Something went wrong while showing this data. Check filings.json and reload the page.
      </p>
    );
  }
}