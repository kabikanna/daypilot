package com.daypilot.controller;

import com.daypilot.entity.FuelLog;
import com.daypilot.entity.ServiceLog;
import com.daypilot.entity.Vehicle;
import com.daypilot.repository.FuelLogRepository;
import com.daypilot.repository.ServiceLogRepository;
import com.daypilot.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleRepository vehicleRepo;
    private final FuelLogRepository fuelLogRepo;
    private final ServiceLogRepository serviceLogRepo;

    // ── Vehicles ──────────────────────────────────────────────────

    @GetMapping
    public List<Vehicle> getAll(Authentication auth) {
        return vehicleRepo.findByUserIdOrderByCreatedAtAsc(auth.getName());
    }

    @PostMapping
    public Vehicle create(@RequestBody Map<String, Object> body, Authentication auth) {
        Vehicle v = Vehicle.builder()
                .userId(auth.getName())
                .name((String) body.get("name"))
                .type(Objects.toString(body.get("type"), "bike"))
                .make((String) body.get("make"))
                .model((String) body.get("model"))
                .yearOfMake(body.get("yearOfMake") != null ? ((Number) body.get("yearOfMake")).intValue() : null)
                .plateNumber((String) body.get("plateNumber"))
                .insuranceExpiry(body.get("insuranceExpiry") != null ? LocalDate.parse((String) body.get("insuranceExpiry")) : null)
                .rcExpiry(body.get("rcExpiry") != null ? LocalDate.parse((String) body.get("rcExpiry")) : null)
                .build();
        return vehicleRepo.save(v);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicle> update(@PathVariable UUID id, @RequestBody Map<String, Object> body, Authentication auth) {
        return vehicleRepo.findByIdAndUserId(id, auth.getName()).map(v -> {
            if (body.get("name") != null) v.setName((String) body.get("name"));
            if (body.get("type") != null) v.setType((String) body.get("type"));
            if (body.get("make") != null) v.setMake((String) body.get("make"));
            if (body.get("model") != null) v.setModel((String) body.get("model"));
            if (body.get("yearOfMake") != null) v.setYearOfMake(((Number) body.get("yearOfMake")).intValue());
            if (body.get("plateNumber") != null) v.setPlateNumber((String) body.get("plateNumber"));
            if (body.get("insuranceExpiry") != null) v.setInsuranceExpiry(LocalDate.parse((String) body.get("insuranceExpiry")));
            if (body.get("rcExpiry") != null) v.setRcExpiry(LocalDate.parse((String) body.get("rcExpiry")));
            return ResponseEntity.ok(vehicleRepo.save(v));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        vehicleRepo.findByIdAndUserId(id, auth.getName()).ifPresent(vehicleRepo::delete);
        return ResponseEntity.noContent().build();
    }

    // ── Fuel Logs ─────────────────────────────────────────────────

    @GetMapping("/{vehicleId}/fuel-logs")
    public ResponseEntity<List<FuelLog>> getFuelLogs(@PathVariable UUID vehicleId, Authentication auth) {
        vehicleRepo.findByIdAndUserId(vehicleId, auth.getName())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        return ResponseEntity.ok(fuelLogRepo.findByVehicleIdOrderByLogDateDesc(vehicleId));
    }

    @PostMapping("/{vehicleId}/fuel-logs")
    public ResponseEntity<FuelLog> addFuelLog(@PathVariable UUID vehicleId,
                                               @RequestBody Map<String, Object> body,
                                               Authentication auth) {
        vehicleRepo.findByIdAndUserId(vehicleId, auth.getName())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        FuelLog log = FuelLog.builder()
                .vehicleId(vehicleId)
                .userId(auth.getName())
                .logDate(body.get("logDate") != null ? LocalDate.parse((String) body.get("logDate")) : LocalDate.now())
                .liters(new BigDecimal(body.get("liters").toString()))
                .totalCost(new BigDecimal(body.get("totalCost").toString()))
                .odometerReading(((Number) body.get("odometerReading")).intValue())
                .isFullTank(body.get("isFullTank") == null || Boolean.TRUE.equals(body.get("isFullTank")))
                .notes((String) body.get("notes"))
                .build();
        return ResponseEntity.ok(fuelLogRepo.save(log));
    }

    @DeleteMapping("/{vehicleId}/fuel-logs/{logId}")
    public ResponseEntity<Void> deleteFuelLog(@PathVariable UUID vehicleId, @PathVariable UUID logId, Authentication auth) {
        fuelLogRepo.findByIdAndUserId(logId, auth.getName()).ifPresent(fuelLogRepo::delete);
        return ResponseEntity.noContent().build();
    }

    // ── Service Logs ──────────────────────────────────────────────

    @GetMapping("/{vehicleId}/service-logs")
    public ResponseEntity<List<ServiceLog>> getServiceLogs(@PathVariable UUID vehicleId, Authentication auth) {
        vehicleRepo.findByIdAndUserId(vehicleId, auth.getName())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        return ResponseEntity.ok(serviceLogRepo.findByVehicleIdOrderByLogDateDesc(vehicleId));
    }

    @PostMapping("/{vehicleId}/service-logs")
    public ResponseEntity<ServiceLog> addServiceLog(@PathVariable UUID vehicleId,
                                                     @RequestBody Map<String, Object> body,
                                                     Authentication auth) {
        vehicleRepo.findByIdAndUserId(vehicleId, auth.getName())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        ServiceLog log = ServiceLog.builder()
                .vehicleId(vehicleId)
                .userId(auth.getName())
                .logDate(body.get("logDate") != null ? LocalDate.parse((String) body.get("logDate")) : LocalDate.now())
                .serviceType((String) body.get("serviceType"))
                .cost(body.get("cost") != null ? new BigDecimal(body.get("cost").toString()) : null)
                .odometerReading(body.get("odometerReading") != null ? ((Number) body.get("odometerReading")).intValue() : null)
                .notes((String) body.get("notes"))
                .nextServiceDate(body.get("nextServiceDate") != null ? LocalDate.parse((String) body.get("nextServiceDate")) : null)
                .nextServiceKm(body.get("nextServiceKm") != null ? ((Number) body.get("nextServiceKm")).intValue() : null)
                .build();
        return ResponseEntity.ok(serviceLogRepo.save(log));
    }

    @DeleteMapping("/{vehicleId}/service-logs/{logId}")
    public ResponseEntity<Void> deleteServiceLog(@PathVariable UUID vehicleId, @PathVariable UUID logId, Authentication auth) {
        serviceLogRepo.findByIdAndUserId(logId, auth.getName()).ifPresent(serviceLogRepo::delete);
        return ResponseEntity.noContent().build();
    }

    // ── Stats ─────────────────────────────────────────────────────

    @GetMapping("/{vehicleId}/stats")
    public ResponseEntity<Map<String, Object>> getStats(@PathVariable UUID vehicleId, Authentication auth) {
        vehicleRepo.findByIdAndUserId(vehicleId, auth.getName())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        List<FuelLog> allFuel = fuelLogRepo.findByVehicleIdOrderByLogDateDesc(vehicleId);
        List<FuelLog> fullTankFuel = fuelLogRepo.findByVehicleIdAndIsFullTankTrueOrderByLogDateDesc(vehicleId);
        List<ServiceLog> services = serviceLogRepo.findByVehicleIdOrderByLogDateDesc(vehicleId);

        Map<String, Object> stats = new HashMap<>();

        // Last fuel
        if (!allFuel.isEmpty()) {
            FuelLog last = allFuel.get(0);
            stats.put("lastFuelDate", last.getLogDate().toString());
            stats.put("lastFuelOdometer", last.getOdometerReading());
            stats.put("lastFuelLiters", last.getLiters());
            stats.put("lastFuelCost", last.getTotalCost());
            stats.put("daysSinceLastFuel", ChronoUnit.DAYS.between(last.getLogDate(), LocalDate.now()));
        }

        // Avg mileage from last 5 full-tank pairs
        if (fullTankFuel.size() >= 2) {
            List<BigDecimal> mileages = new ArrayList<>();
            for (int i = 0; i < Math.min(fullTankFuel.size() - 1, 5); i++) {
                FuelLog current = fullTankFuel.get(i);
                FuelLog previous = fullTankFuel.get(i + 1);
                int kmTravelled = current.getOdometerReading() - previous.getOdometerReading();
                if (kmTravelled > 0 && current.getLiters().compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal mileage = BigDecimal.valueOf(kmTravelled)
                            .divide(current.getLiters(), 2, RoundingMode.HALF_UP);
                    mileages.add(mileage);
                }
            }
            if (!mileages.isEmpty()) {
                BigDecimal avg = mileages.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(mileages.size()), 2, RoundingMode.HALF_UP);
                stats.put("avgMileage", avg);
            }
        }

        // Last service
        if (!services.isEmpty()) {
            ServiceLog last = services.get(0);
            stats.put("lastServiceDate", last.getLogDate().toString());
            stats.put("lastServiceType", last.getServiceType());
            stats.put("daysSinceLastService", ChronoUnit.DAYS.between(last.getLogDate(), LocalDate.now()));
            if (last.getNextServiceDate() != null) {
                stats.put("nextServiceDate", last.getNextServiceDate().toString());
                stats.put("daysToNextService", ChronoUnit.DAYS.between(LocalDate.now(), last.getNextServiceDate()));
            }
            if (last.getNextServiceKm() != null) {
                stats.put("nextServiceKm", last.getNextServiceKm());
            }
        }

        stats.put("totalFuelLogs", allFuel.size());
        stats.put("totalServiceLogs", services.size());

        return ResponseEntity.ok(stats);
    }
}
