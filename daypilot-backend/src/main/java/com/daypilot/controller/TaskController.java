package com.daypilot.controller;

import com.daypilot.dto.request.CreateTaskRequest;
import com.daypilot.dto.request.UpdateTaskRequest;
import com.daypilot.dto.response.TaskResponse;
import com.daypilot.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public List<TaskResponse> getAllTasks() {
        return taskService.getAllTasks();
    }

    @GetMapping("/today")
    public List<TaskResponse> getTodayTasks() {
        return taskService.getPendingTasksForToday();
    }

    @GetMapping("/date/{date}")
    public List<TaskResponse> getTasksForDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return taskService.getPendingTasksForDate(date);
    }

    @GetMapping("/overdue")
    public List<TaskResponse> getOverdueTasks() {
        return taskService.getOverdueTasks();
    }

    @GetMapping("/completed")
    public List<TaskResponse> getCompletedTasks() {
        return taskService.getCompletedTasks();
    }

    @GetMapping("/{id}")
    public TaskResponse getTask(@PathVariable UUID id) {
        return taskService.getTask(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse createTask(@RequestBody @Valid CreateTaskRequest request) {
        return taskService.createTask(request);
    }

    @PutMapping("/{id}")
    public TaskResponse updateTask(@PathVariable UUID id,
                                   @RequestBody @Valid UpdateTaskRequest request) {
        return taskService.updateTask(id, request);
    }

    @PatchMapping("/{id}/complete")
    public TaskResponse completeTask(@PathVariable UUID id) {
        return taskService.completeTask(id);
    }

    @PatchMapping("/{id}/uncomplete")
    public TaskResponse uncompleteTask(@PathVariable UUID id) {
        return taskService.uncompleteTask(id);
    }

    @PatchMapping("/{id}/postpone")
    public TaskResponse postponeTask(@PathVariable UUID id,
                                     @RequestBody Map<String, Object> body) {
        LocalDate newDate = LocalDate.parse(body.get("date").toString());
        return taskService.postponeTask(id, newDate);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable UUID id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }
}
