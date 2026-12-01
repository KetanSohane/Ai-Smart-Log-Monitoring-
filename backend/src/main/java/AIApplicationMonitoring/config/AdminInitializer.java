
package AIApplicationMonitoring.config;

import AIApplicationMonitoring.repository.UserRepository;
import AIApplicationMonitoring.user.User;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class AdminInitializer {

    @Bean
    CommandLineRunner createFirstAdmin(
            UserRepository userRepository,
            BCryptPasswordEncoder passwordEncoder) {

        return args -> {
            String adminPassword = System.getenv("ADMIN_PASSWORD");

            if (adminPassword == null || adminPassword.isBlank()) {
                return;
            }

            String adminUsername = System.getenv("ADMIN_USERNAME");
            if (adminUsername == null || adminUsername.isBlank()) {
                adminUsername = "admin";
            }

            String adminEmail = System.getenv("ADMIN_EMAIL");
            if (adminEmail == null || adminEmail.isBlank()) {
                adminEmail = "admin@aimonitoring.local";
            }

            if (!userRepository.existsByUsername(adminUsername)) {

                User admin = new User();

                admin.setUsername(adminUsername);
                admin.setEmail(adminEmail);

                admin.setPassword(
                        passwordEncoder.encode(
                                adminPassword));

                admin.setRole("ADMIN");

                userRepository.save(admin);

                System.out.println(
                        "First Admin account created successfully.");
            }
        };
    }
}
