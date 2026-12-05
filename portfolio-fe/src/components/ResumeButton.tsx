import { ExternalLink, Download } from "lucide-react";
import { resolveUrl } from "../api/client";

interface ResumeButtonProps {
  url?: string;
  variant?: "primary" | "ghost" | "compact";
  downloadName?: string;
}

const getFilename = (url: string, downloadName?: string): string => {
  if (downloadName) return downloadName;
  const segment = url.split("/").pop() ?? "resume";
  return segment.includes(".") ? segment : `${segment}.pdf`;
};

export const ResumeButton = ({
  url,
  variant = "primary",
  downloadName,
}: ResumeButtonProps) => {
  if (!url?.trim()) return null;

  const resolved = resolveUrl(url);
  if (!resolved) return null;
  const filename = getFilename(resolved, downloadName);

  if (variant === "compact") {
    return (
      <a
        href={resolved}
        target="_blank"
        rel="noreferrer"
        className="resume-btn resume-btn--compact"
      >
        Resume
      </a>
    );
  }

  return (
    <div className={`resume-btn-group resume-btn-group--${variant}`}>
      <a
        href={resolved}
        target="_blank"
        rel="noreferrer"
        className="resume-btn resume-btn--view"
        data-track="resume:View Resume"
      >
        <ExternalLink size={18} />
        View Resume
      </a>
      <a
        href={resolved}
        download={filename}
        className="resume-btn resume-btn--download"
        data-track="resume:Download"
      >
        <Download size={18} />
        Download
      </a>
    </div>
  );
};
