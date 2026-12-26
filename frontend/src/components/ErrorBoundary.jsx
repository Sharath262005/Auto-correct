import { Component } from "react";
import ErrorMessage from "./ErrorMessage.jsx";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "An unexpected UI error occurred."
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-container">
          <ErrorMessage
            message={this.state.message}
            onRetry={this.handleReset}
          />
        </section>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
