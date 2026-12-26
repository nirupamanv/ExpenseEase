import { CheckCircle2, XCircle } from "lucide-react";

export default function Notice({ notice, onDismiss }) {
  if (!notice) return null;
  const Icon = notice.kind === "success" ? CheckCircle2 : XCircle;
  return (
    <div className={`notice ${notice.kind}`} role="status">
      <Icon size={18} />
      <span>{notice.message}</span>
      {onDismiss && <button className="notice-dismiss" onClick={onDismiss} aria-label="Dismiss">×</button>}
    </div>
  );
}

