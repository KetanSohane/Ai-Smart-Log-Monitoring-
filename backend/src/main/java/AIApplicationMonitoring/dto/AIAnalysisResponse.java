
package AIApplicationMonitoring.dto;

public class AIAnalysisResponse {

    private String severity;
    private String analysis;
    private String recommendation;

    public AIAnalysisResponse() {
    }

    public AIAnalysisResponse(
            String severity,
            String analysis,
            String recommendation) {

        this.severity = severity;
        this.analysis = analysis;
        this.recommendation = recommendation;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public String getAnalysis() {
        return analysis;
    }

    public void setAnalysis(String analysis) {
        this.analysis = analysis;
    }

    public String getRecommendation() {
        return recommendation;
    }

    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }
}
