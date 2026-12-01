
import { useState } from "react";

function DocumentAnalyzer() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const allowedExtensions = ["pdf", "docx", "txt"];

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false;

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Only PDF, DOCX and TXT files are supported.");
      return false;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return false;
    }

    setError("");
    setResult(null);
    setFile(selectedFile);
    return true;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    validateFile(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    validateFile(droppedFile);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a document first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "http://localhost:8080/api/documents/extract",
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Document extraction failed.");
      }

      setResult(data);
    } catch (err) {
      console.error("Document upload error:", err);
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setResult(null);
    setError("");
  };

  const handleCopyText = async () => {
    if (!result?.extractedText) return;

    try {
      await navigator.clipboard.writeText(result.extractedText);
    } catch {
      setError("Unable to copy text.");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>AI Document Analyzer</h1>
        <p style={styles.subtitle}>
          Upload your document to extract and prepare content for AI analysis.
        </p>
      </div>

      <div style={styles.card}>
        <div style={styles.uploadTitle}>Upload Document</div>

        <div
          style={{
            ...styles.dropZone,
            ...(dragging ? styles.dragging : {}),
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <div style={styles.uploadIcon}>📄</div>

          <h3 style={styles.dropTitle}>
            Drag and drop your document here
          </h3>

          <p style={styles.dropSubtitle}>
            or select a file from your computer
          </p>

          <label style={styles.uploadButton}>
            Browse Files
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </label>

          <p style={styles.supported}>
            Supported: PDF, DOCX, TXT · Maximum size: 10 MB
          </p>
        </div>

        {file && (
          <div style={styles.fileCard}>
            <div style={styles.fileInfo}>
              <span style={styles.fileIcon}>📑</span>

              <div style={styles.fileDetails}>
                <div style={styles.fileName}>{file.name}</div>
                <div style={styles.fileSize}>
                  {(file.size / 1024).toFixed(2)} KB
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemoveFile}
              style={styles.removeButton}
            >
              Remove
            </button>
          </div>
        )}

        {error && <div style={styles.error}>{error}</div>}

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!file || loading}
          style={{
            ...styles.analyzeButton,
            opacity: !file || loading ? 0.6 : 1,
            cursor: !file || loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Extracting Document..." : "Extract Document Text"}
        </button>
      </div>

      {result && (
        <div style={styles.resultCard}>
          <div style={styles.resultHeader}>
            <div>
              <h2 style={styles.resultTitle}>Extraction Successful</h2>
              <p style={styles.resultSubtitle}>
                Your document has been processed successfully.
              </p>
            </div>

            <span style={styles.successBadge}>✓ Success</span>
          </div>

          <div style={styles.stats}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>File Name</span>
              <strong style={styles.statValue}>{result.fileName}</strong>
            </div>

            <div style={styles.statBox}>
              <span style={styles.statLabel}>Characters Extracted</span>
              <strong style={styles.statValue}>
                {result.characterCount}
              </strong>
            </div>
          </div>

          <div style={styles.previewHeader}>
            <h3 style={styles.previewTitle}>Extracted Text Preview</h3>

            <button
              type="button"
              onClick={handleCopyText}
              style={styles.copyButton}
            >
              Copy Text
            </button>
          </div>

          <pre style={styles.textPreview}>
            {result.extractedText}
          </pre>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "28px",
    color: "#e2e8f0",
    fontFamily: "Arial, sans-serif",
    maxWidth: "1200px",
    margin: "0 auto",
  },

  header: {
    marginBottom: "25px",
  },

  title: {
    fontSize: "28px",
    fontWeight: "bold",
    margin: "0 0 10px",
    color: "#f8fafc",
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: "14px",
    margin: 0,
  },

  card: {
    background: "#151f32",
    border: "1px solid #263650",
    borderRadius: "14px",
    padding: "24px",
    marginBottom: "25px",
  },

  uploadTitle: {
    fontSize: "18px",
    fontWeight: "bold",
    marginBottom: "20px",
  },

  dropZone: {
    border: "2px dashed #435575",
    borderRadius: "12px",
    padding: "40px 20px",
    textAlign: "center",
    background: "#101a2c",
    transition: "0.2s",
  },

  dragging: {
    borderColor: "#8174ff",
    background: "#1a2440",
  },

  uploadIcon: {
    fontSize: "42px",
    marginBottom: "12px",
  },

  dropTitle: {
    color: "#e2e8f0",
    fontSize: "17px",
    margin: "0 0 8px",
  },

  dropSubtitle: {
    color: "#94a3b8",
    fontSize: "13px",
    marginBottom: "20px",
  },

  uploadButton: {
    display: "inline-block",
    background: "#5546e8",
    color: "#ffffff",
    padding: "11px 22px",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  supported: {
    color: "#64748b",
    fontSize: "12px",
    marginTop: "20px",
  },

  fileCard: {
    marginTop: "20px",
    padding: "15px",
    border: "1px solid #30415e",
    borderRadius: "10px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
  },

  fileInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
  },

  fileIcon: {
    fontSize: "25px",
  },

  fileDetails: {
    minWidth: 0,
  },

  fileName: {
    color: "#e2e8f0",
    fontWeight: "bold",
    fontSize: "14px",
    overflowWrap: "anywhere",
  },

  fileSize: {
    color: "#94a3b8",
    fontSize: "12px",
    marginTop: "5px",
  },

  removeButton: {
    background: "transparent",
    color: "#f87171",
    border: "1px solid #7f344b",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
  },

  error: {
    background: "#3b1d2a",
    border: "1px solid #7f344b",
    color: "#ffb4c2",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "15px",
    fontSize: "13px",
  },

  analyzeButton: {
    width: "100%",
    marginTop: "20px",
    padding: "14px",
    background: "#5546e8",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
    fontSize: "14px",
  },

  resultCard: {
    background: "#151f32",
    border: "1px solid #263650",
    borderRadius: "14px",
    padding: "24px",
  },

  resultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    flexWrap: "wrap",
  },

  resultTitle: {
    margin: "0 0 8px",
    color: "#f8fafc",
    fontSize: "20px",
  },

  resultSubtitle: {
    color: "#94a3b8",
    fontSize: "13px",
  },

  successBadge: {
    background: "#15352b",
    color: "#86efac",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "12px",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
    marginTop: "20px",
  },

  statBox: {
    background: "#0d1728",
    border: "1px solid #30415e",
    padding: "16px",
    borderRadius: "10px",
  },

  statLabel: {
    display: "block",
    color: "#94a3b8",
    fontSize: "12px",
    marginBottom: "8px",
  },

  statValue: {
    display: "block",
    color: "#e2e8f0",
    fontSize: "16px",
    overflowWrap: "anywhere",
  },

  previewHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    marginTop: "25px",
  },

  previewTitle: {
    fontSize: "16px",
    color: "#e2e8f0",
  },

  copyButton: {
    background: "#263650",
    color: "#e2e8f0",
    border: "1px solid #405473",
    padding: "8px 12px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  textPreview: {
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    background: "#0d1728",
    border: "1px solid #30415e",
    borderRadius: "10px",
    padding: "18px",
    color: "#cbd5e1",
    fontSize: "13px",
    lineHeight: "1.7",
    maxHeight: "450px",
    overflowY: "auto",
    fontFamily: "Consolas, monospace",
  },
};

export default DocumentAnalyzer;
