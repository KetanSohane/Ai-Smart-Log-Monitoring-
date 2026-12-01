
package AIApplicationMonitoring.controller;

import AIApplicationMonitoring.dto.RegisterUserRequest;
import AIApplicationMonitoring.dto.LoginRequest;
import AIApplicationMonitoring.dto.LoginResponse;
import AIApplicationMonitoring.service.UserService;
import AIApplicationMonitoring.user.User;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Register New User
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(
            @RequestBody RegisterUserRequest request) {
        final User user;
        try {
            user = userService.createUser(request);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    exception.getMessage());
        }

        return Map.of(
                "message", "User registered successfully",
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole());
    }

    // User Login
    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        final LoginResponse loginResponse;
        try {
            loginResponse = userService.login(request);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid username or password");
        }

        // Create authenticated user
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                loginResponse.getUsername(),
                null,
                List.of(
                        new SimpleGrantedAuthority(
                                "ROLE_" + loginResponse.getRole())));

        // Create Security Context
        SecurityContext context = SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        // Save authentication in HTTP session
        HttpSessionSecurityContextRepository repository = new HttpSessionSecurityContextRepository();

        repository.saveContext(
                context,
                httpRequest,
                httpResponse);

        return loginResponse;
    }

    // User Logout
    @PostMapping("/logout")
    public Map<String, String> logout(
            HttpServletRequest request,
            HttpServletResponse response) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        new SecurityContextLogoutHandler().logout(
                request,
                response,
                authentication);

        return Map.of(
                "message", "Logout successful");
    }
}
