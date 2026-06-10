# Runtime stage: lightweight OpenJDK image
FROM eclipse-temurin:21-jre-alpine

ARG ELASTIC_APM_AGENT_VERSION=1.52.0

WORKDIR /app

# Download Elastic APM Java agent for distributed tracing
RUN wget -q \
    "https://repo1.maven.org/maven2/co/elastic/apm/elastic-apm-agent/${ELASTIC_APM_AGENT_VERSION}/elastic-apm-agent-${ELASTIC_APM_AGENT_VERSION}.jar" \
    -O /app/elastic-apm-agent.jar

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

# Start Spring Boot app with Elastic APM Java agent
ENTRYPOINT ["java", "-javaagent:/app/elastic-apm-agent.jar", "-jar", "app.jar"]
