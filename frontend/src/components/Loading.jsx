import { Loader2 } from "lucide-react";

function Loading({ message = "Loading..." }) {
  return (
    <div className="status-box loading-box" role="status" aria-live="polite">
      <Loader2 className="spin-icon" size={18} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export default Loading;
