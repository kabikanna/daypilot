package com.daypilot.service;

import com.daypilot.dto.request.CreateTaskRequest;
import com.daypilot.dto.request.UpdateTaskRequest;
import com.daypilot.dto.response.TaskResponse;
import com.daypilot.entity.Task;
import com.daypilot.exception.ResourceNotFoundException;
import com.daypilot.exception.UnauthorizedException;
import com.daypilot.repository.TaskRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;

    public List<TaskResponse> getAllTasks() {
        String userId = SecurityUtils.getCurrentUserId();
        return taskRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(TaskResponse::from).toList();
    }

    public List<TaskResponse> getPendingTasksForToday() {
        String userId = SecurityUtils.getCurrentUserId();
        return taskRepository.findPendingTasksForDate(userId, LocalDate.now())
                .stream().map(TaskResponse::from).toList();
    }

    public List<TaskResponse> getPendingTasksForDate(LocalDate date) {
        String userId = SecurityUtils.getCurrentUserId();
        return taskRepository.findPendingTasksForDate(userId, date)
                .stream().map(TaskResponse::from).toList();
    }

    public List<TaskResponse> getOverdueTasks() {
        String userId = SecurityUtils.getCurrentUserId();
        return taskRepository.findOverdueTasks(userId, LocalDate.now())
                .stream().map(TaskResponse::from).toList();
    }

    public List<TaskResponse> getCompletedTasks() {
        String userId = SecurityUtils.getCurrentUserId();
        return taskRepository.findCompletedTasks(userId)
                .stream().map(TaskResponse::from).toList();
    }

    public TaskResponse getTask(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        return taskRepository.findByIdAndUserId(id, userId)
                .map(TaskResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    @Transactional
    public TaskResponse createTask(CreateTaskRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        Task task = Task.builder()
                .userId(userId)
                .title(request.title())
                .description(request.description())
                .priority(request.priority() != null ? request.priority() : Task.Priority.MEDIUM)
                .category(request.category())
                .scheduledDate(request.scheduledDate())
                .dueDate(request.dueDate())
                .carryForward(request.carryForward() != null ? request.carryForward() : true)
                .build();
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(UUID id, UpdateTaskRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (request.title() != null) task.setTitle(request.title());
        if (request.description() != null) task.setDescription(request.description());
        if (request.priority() != null) task.setPriority(request.priority());
        if (request.category() != null) task.setCategory(request.category());
        if (request.scheduledDate() != null) task.setScheduledDate(request.scheduledDate());
        if (request.dueDate() != null) task.setDueDate(request.dueDate());
        if (request.carryForward() != null) task.setCarryForward(request.carryForward());

        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse completeTask(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (task.getStatus() == Task.TaskStatus.COMPLETED) {
            throw new IllegalArgumentException("Task is already completed");
        }

        task.setStatus(Task.TaskStatus.COMPLETED);
        task.setCompletedAt(OffsetDateTime.now());
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse uncompleteTask(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        task.setStatus(Task.TaskStatus.PENDING);
        task.setCompletedAt(null);
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse postponeTask(UUID id, LocalDate newDate) {
        String userId = SecurityUtils.getCurrentUserId();
        Task task = taskRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        // Postpone changes scheduled date but preserves original due date
        task.setScheduledDate(newDate);
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        if (!taskRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Task not found");
        }
        taskRepository.deleteById(id);
    }
}
