package com.railpass.connect;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class RailpassConnectApplication {

    public static void main(String[] args) {

        /**
         * Load environment variables from the .env file located at the project root.
         * This allows us to inject things like Database Credentials securely.
         */
        Dotenv dotenv = Dotenv.configure()
                .directory("./")
                .ignoreIfMissing()
                .load();
        
        // Inject each loaded property into the system properties so Spring Boot can
        // access them (e.g. in application.yml)
        dotenv.entries().forEach(entry -> {
            System.setProperty(entry.getKey(), entry.getValue());
        });

        // Start the Spring Boot application
        SpringApplication.run(RailpassConnectApplication.class, args);
    }
}
