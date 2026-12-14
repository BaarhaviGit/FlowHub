# Stage 1: Build the application
FROM maven:3.9.6-eclipse-temurin-17 AS builder
# Free hosting tiers cap the builder at 512 MB, so keep Maven inside it.
ENV MAVEN_OPTS="-Xmx400m -XX:+UseSerialGC"
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -q clean package -Dmaven.test.skip=true

# Stage 2: Run the application
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
