package pl.piomin.services.api.config;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

@Component
@Profile("prod")
public class DatasourceHealthCheck {

    @PostConstruct
    public void validateDatasourceConfig() {
        String username = System.getenv("DB_USERNAME");
        String password = System.getenv("DB_PASSWORD");

        if (username == null || username.isEmpty()) {
            throw new IllegalStateException(
                "FATAL: DB_USERNAME environment variable is required but not set. " +
                "Set DB_USERNAME in your environment before starting the application."
            );
        }

        if (password == null || password.isEmpty()) {
            throw new IllegalStateException(
                "FATAL: DB_PASSWORD environment variable is required but not set. " +
                "Set DB_PASSWORD in your environment before starting the application."
            );
        }
    }
}
