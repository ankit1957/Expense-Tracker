
package com.expensetracker;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableCaching
public class ExpenseTrackerApplication {

    public static void main(String[] args) {

        // Load environment variables from .env
        Dotenv dotenv = Dotenv.configure()
                .directory("./")
                .ignoreIfMissing()
                .load();

        dotenv.entries().forEach(entry ->
                System.setProperty(
                        entry.getKey(),
                        entry.getValue()
                )
        );

        // Start Spring Boot
        SpringApplication.run(ExpenseTrackerApplication.class, args);
    }
}
