
package AIApplicationMonitoring.dto;

public class DocumentError {

    private String category;
    private String severity;
    private String originalText;
    private String suggestion;
    private String explanation;

    public DocumentError() {
    }

    public DocumentError(
            String category,
            String severity,
            String originalText,
            String suggestion,
            String explanation) {

        this.category = category;
        this.severity = severity;
        this.originalText = originalText;
        this.suggestion = suggestion;
        this.explanation = explanation;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public String getOriginalText() {
        return originalText;
    }

    public void setOriginalText(String originalText) {
        this.originalText = originalText;
    }

    public String getSuggestion() {
        return suggestion;
    }

    public void setSuggestion(String suggestion) {
        this.suggestion = suggestion;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }
}
