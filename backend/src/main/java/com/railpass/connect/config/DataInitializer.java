package com.railpass.connect.config;

import com.railpass.connect.model.User;
import com.railpass.connect.model.Train;
import com.railpass.connect.model.Coach;
import com.railpass.connect.repository.UserRepository;
import com.railpass.connect.repository.TrainRepository;
import com.railpass.connect.repository.CoachRepository;
import com.railpass.connect.repository.CoachAvailabilityRepository;
import com.railpass.connect.repository.BookingRepository;
import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import com.railpass.connect.service.RailApiService;
import com.railpass.connect.service.TrainSeedService;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TrainRepository trainRepository;

    @Autowired
    private CoachRepository coachRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CoachAvailabilityRepository coachAvailabilityRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TrainSeedService trainSeedService;

    @Override
    public void run(String... args) throws Exception {
        Dotenv dotenv = Dotenv.configure()
                .directory("./")
                .ignoreIfMissing()
                .load();

        String adminEmail = dotenv.get("ADMIN_EMAIL", "admin@gmail.com");
        String adminPassword = dotenv.get("ADMIN_PASSWORD", "admin123");
        String customerEmail = dotenv.get("CUSTOMER_EMAIL", "user@gmail.com");
        String customerPassword = dotenv.get("CUSTOMER_PASSWORD", "user123");

        // Initialize Admin
        userRepository.findByEmail(adminEmail).ifPresentOrElse(
                admin -> {
                    admin.setPassword(passwordEncoder.encode(adminPassword));
                    userRepository.save(admin);
                },
                () -> {
                    Set<String> adminRoles = new HashSet<>();
                    adminRoles.add("ROLE_ADMIN");
                    User admin = User.builder()
                            .email(adminEmail)
                            .password(passwordEncoder.encode(adminPassword))
                            .fullName("System Admin")
                            .roles(adminRoles)
                            .build();
                    userRepository.save(admin);
                });
        System.out.println("Default Admin user reset: " + adminEmail + " / " + adminPassword);

        // Initialize Customer
        userRepository.findByEmail(customerEmail).ifPresentOrElse(
                customer -> {
                    customer.setPassword(passwordEncoder.encode(customerPassword));
                    userRepository.save(customer);
                },
                () -> {
                    Set<String> customerRoles = new HashSet<>();
                    customerRoles.add("ROLE_USER");
                    User customer = User.builder()
                            .email(customerEmail)
                            .password(passwordEncoder.encode(customerPassword))
                            .fullName("Test Customer")
                            .roles(customerRoles)
                            .build();
                    userRepository.save(customer);
                });
        System.out.println("Default Customer user reset: " + customerEmail + " / " + customerPassword);

        // Start heavy data seeding in the BACKGROUND
        trainSeedService.seedAllRoutes();
        System.out.println("Spawned background train seeding task. Server is ready!");
    }

}
