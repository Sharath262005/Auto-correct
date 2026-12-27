import { BookOpen, ExternalLink, FileText } from "lucide-react";

function MedicalTermCard({ termData, queryContext, aliasMatched }) {
  if (!termData) {
    return null;
  }

  return (
    <article className="term-card" aria-live="polite">
      <div className="term-card-header">
        <div>
          <div className="term-title-row">
            <BookOpen size={20} className="term-icon" aria-hidden="true" />
            <h2 className="term-title">{termData.term}</h2>
            {termData.category && (
              <span className="category-pill">{termData.category}</span>
            )}
          </div>
          {queryContext && (
            <p className="term-context">
              {aliasMatched
                ? `Resolved alias "${aliasMatched}" → ${termData.term}`
                : `Showing definition for query "${queryContext}"`}
            </p>
          )}
        </div>
        {typeof termData.frequency === "number" && (
          <span className="frequency-badge">Frequency: {termData.frequency}</span>
        )}
      </div>

      <p className="term-definition">{termData.definition}</p>

      {Array.isArray(termData.aliases) && termData.aliases.length > 0 && (
        <div className="term-aliases">
          <span className="meta-label">Common aliases:</span>
          <div className="alias-chips">
            {termData.aliases.map((alias) => (
              <span key={alias} className="alias-chip">
                {alias}
              </span>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(termData.documents) && termData.documents.length > 0 && (
        <div className="term-documents">
          <span className="meta-label">Verified Reference Documents:</span>
          <ul className="term-doc-list">
            {termData.documents.map((doc) => (
              <li key={doc.id} className="term-doc-item">
                <a
                  href={doc.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="term-doc-link"
                >
                  <FileText size={14} aria-hidden="true" />
                  <span>{doc.title}</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <p className="term-doc-summary">{doc.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {termData.source_name && (
        <div className="term-source">
          <span className="meta-label">Source:</span>
          {termData.source_url ? (
            <a
              href={termData.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="source-link"
            >
              <span>{termData.source_name}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : (
            <span>{termData.source_name}</span>
          )}
        </div>
      )}
    </article>
  );
}

export default MedicalTermCard;
