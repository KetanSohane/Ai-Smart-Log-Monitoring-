
package AIApplicationMonitoring.dto;

public class LoginResponse {

    private String message;
    private Long userId;
    private String username;
    private String email;
    private String role;

    public LoginResponse() {
    }

    public LoginResponse(
            String message,
            Long userId,
            String username,
            String email,
            String role) {

        this.message = message;
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }
}
