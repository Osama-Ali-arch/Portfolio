import "./ErrorState.css";

interface ErrorStateProps {
  onRetry: () => void;
}

export const ErrorState = ({ onRetry }: ErrorStateProps) => (
  <div className="error-state">
    <h2>Unable to load portfolio</h2>
    <p>Make sure the backend is running on port 5000.</p>
    <button onClick={onRetry} className="error-state__btn">Retry</button>
  </div>
);
