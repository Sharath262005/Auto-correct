import { ExternalLink, FileText } from "lucide-react";

function MedicalDocumentCard({ documentData, onSelectRelatedTerm }) {
  if (!documentData) {
    return null;
  }

  return (
    <article className="document-card">
      <div className="document-card-header">
        <div className="document-badges">
          <span className="doc-type-pill">
            <FileText size={13} aria-hidden="true" />
            {documentData.documentType}
          </span>
          <span className="category-pill">{documentData.category}</span>
        </div>
      </div>

      <h3 className="document-title">{documentData.title}</h3>
      <p className="document-summary">{documentData.summary}</p>

      {Array.isArray(documentData.keyPoints) && documentData.keyPoints.length > 0 && (
        <ul className="document-keypoints">
          {documentData.keyPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}

      <div className="document-footer">
        <a
          href={documentData.documentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="source-link"
        >
          <span>{documentData.sourceName}</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>

        {documentData.relatedTerm && onSelectRelatedTerm && (
          <button
            type="button"
            className="related-term-button"
            onClick={() => onSelectRelatedTerm(documentData)}
          >
            View term: {documentData.relatedTerm}
          </button>
        )}
      </div>
    </article>
  );
}

export default MedicalDocumentCard;
