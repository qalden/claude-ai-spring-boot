# Runtime stage: lightweight OpenJDK image
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copy pre-built JAR
COPY api/target/api-*.jar app.jar

# Create non-root user for security
RUN addgroup -g 1000 appuser && \
    adduser -D -u 1000 -G appuser appuser && \
    chown -R appuser:appuser /app

USER appuser

# Expose port 8080
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
  CMD wget -qO- http://localhost:8080/actuator/health || exit 1

# Start Spring Boot app
ENTRYPOINT ["java", "-jar", "app.jar"]
