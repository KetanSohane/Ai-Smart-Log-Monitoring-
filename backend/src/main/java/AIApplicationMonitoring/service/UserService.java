
package AIApplicationMonitoring.service;

import AIApplicationMonitoring.dto.RegisterUserRequest;
import AIApplicationMonitoring.dto.LoginRequest;
import AIApplicationMonitoring.dto.LoginResponse;
import AIApplicationMonitoring.repository.UserRepository;
import AIApplicationMonitoring.user.User;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Register New User
    @Transactional
    public User createUser(RegisterUserRequest request) {

        // Username validation
        if (request.getUsername() == null ||
                request.getUsername().isBlank()) {
            throw new IllegalArgumentException(
                    "Username is required");
        }

        String username = request.getUsername().trim();

        if (username.length() < 3) {
            throw new IllegalArgumentException(
                    "Username must contain at least 3 characters");
        }

        // Email validation
        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {
            throw new IllegalArgumentException(
                    "Email is required");
        }

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        if (!email.matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            throw new IllegalArgumentException(
                    "Please enter a valid email address");
        }

        // Password validation
        if (request.getPassword() == null ||
                request.getPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters");
        }

        // Check duplicate username
        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException(
                    "Username already exists");
        }

        // Check duplicate email
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email already exists");
        }

        // Public registration users cannot become ADMIN
        // All newly registered users receive VIEWER role
        String role = "VIEWER";

        // Create user
        User user = new User();

        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        return userRepository.save(user);
    }

    // User Login
    public LoginResponse login(LoginRequest request) {

        // Validate input
        if (request.getUsername() == null ||
                request.getUsername().isBlank() ||
                request.getPassword() == null ||
                request.getPassword().isBlank()) {

            throw new IllegalArgumentException(
                    "Username and password are required");
        }

        String username = request.getUsername().trim();

        // Find user
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid username or password"));

        // Verify password
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid username or password");
        }

        // Return login response
        return new LoginResponse(
                "Login successful",
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole());
    }
}
