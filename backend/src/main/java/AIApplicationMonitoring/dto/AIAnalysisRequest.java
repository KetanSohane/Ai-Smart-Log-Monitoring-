
package AIApplicationMonitoring.dto;

public class AIAnalysisRequest {

    private String message;

    public AIAnalysisRequest() {
    }

    public AIAnalysisRequest(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
