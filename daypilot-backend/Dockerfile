FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S daypilot && adduser -S daypilot -G daypilot
COPY --from=build /app/target/*.jar app.jar
RUN chown daypilot:daypilot app.jar
USER daypilot
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s CMD wget -qO- http://localhost:8080/api/health || exit 1
ENTRYPOINT ["java", "-Dspring.profiles.active=prod", "-jar", "app.jar"]
