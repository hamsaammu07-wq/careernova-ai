# Stage 1: Build Spring Boot executable JAR using Java 21 & Maven
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests clean package

# Stage 2: Minimal Java 21 runtime image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S careernova && adduser -S careernova -G careernova \
    && mkdir -p /var/data/careernova/resumes \
    && chown -R careernova:careernova /app /var/data/careernova

COPY --from=builder --chown=careernova:careernova /build/target/*.jar /app/app.jar

USER careernova

ENV SPRING_PROFILES_ACTIVE=prod
ENV RESUME_UPLOAD_DIR=/var/data/careernova/resumes

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD sh -c "wget -qO- http://127.0.0.1:${PORT:-8080}/api/health >/dev/null || exit 1"

ENTRYPOINT ["sh", "-c", "exec java -XX:MaxRAMPercentage=75.0 -Dserver.port=${PORT:-8080} -jar /app/app.jar"]
