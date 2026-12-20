FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy wrapper first for dependency caching
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw dependency:go-offline -q

# Build
COPY src ./src
RUN ./mvnw package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S daypilot && adduser -S daypilot -G daypilot
COPY --from=build /app/target/*.jar app.jar
RUN chown daypilot:daypilot app.jar
USER daypilot
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s CMD wget -qO- http://localhost:8080/api/health || exit 1
ENTRYPOINT ["java", "-Dspring.profiles.active=prod", "-jar", "app.jar"]
