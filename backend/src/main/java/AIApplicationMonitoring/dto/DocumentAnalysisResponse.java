
package AIApplicationMonitoring.dto;

import java.util.List;

public class DocumentAnalysisResponse {

    private String fileName;
    private String summary;
    private int totalErrors;
    private int totalWarnings;
    private int correctCount;
    private int errorCount;
    private double accuracyScore;
    private List<DocumentError> errors;
    private String correctedText;

    public DocumentAnalysisResponse() {
    }

    public DocumentAnalysisResponse(
            String fileName,
            String summary,
            int totalErrors,
            int totalWarnings,
            int correctCount,
            int errorCount,
            double accuracyScore,
            List<DocumentError> errors,
            String correctedText) {

        this.fileName = fileName;
        this.summary = summary;
        this.totalErrors = totalErrors;
        this.totalWarnings = totalWarnings;
        this.correctCount = correctCount;
        this.errorCount = errorCount;
        this.accuracyScore = accuracyScore;
        this.errors = errors;
        this.correctedText = correctedText;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public int getTotalErrors() {
        return totalErrors;
    }

    public void setTotalErrors(int totalErrors) {
        this.totalErrors = totalErrors;
    }

    public int getTotalWarnings() {
        return totalWarnings;
    }

    public void setTotalWarnings(int totalWarnings) {
        this.totalWarnings = totalWarnings;
    }

    public int getCorrectCount() {
        return correctCount;
    }

    public void setCorrectCount(int correctCount) {
        this.correctCount = correctCount;
    }

    public int getErrorCount() {
        return errorCount;
    }

    public void setErrorCount(int errorCount) {
        this.errorCount = errorCount;
    }

    public double getAccuracyScore() {
        return accuracyScore;
    }

    public void setAccuracyScore(double accuracyScore) {
        this.accuracyScore = accuracyScore;
    }

    public List<DocumentError> getErrors() {
        return errors;
    }

    public void setErrors(List<DocumentError> errors) {
        this.errors = errors;
    }

    public String getCorrectedText() {
        return correctedText;
    }

    public void setCorrectedText(String correctedText) {
        this.correctedText = correctedText;
    }
}
