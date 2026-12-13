package com.daypilot.service;

import com.daypilot.dto.request.CreateTaskRequest;
import com.daypilot.dto.response.TaskResponse;
import com.daypilot.entity.Task;
import com.daypilot.exception.ResourceNotFoundException;
import com.daypilot.repository.TaskRepository;
import com.daypilot.security.DayPilotUserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    private static final String USER_ID = "user-123";

    @BeforeEach
    void setUpAuth() {
        DayPilotUserPrincipal principal = new DayPilotUserPrincipal(USER_ID, "test@example.com");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, List.of(new SimpleGrantedAuthority("ROLE_USER")))
        );
    }

    @Test
    void createTask_shouldPersistWithCarryForwardEnabled() {
        CreateTaskRequest request = new CreateTaskRequest(
                "Buy groceries", null, Task.Priority.MEDIUM, null,
                LocalDate.now(), LocalDate.now().plusDays(2), true
        );

        Task saved = Task.builder()
                .id(UUID.randomUUID())
                .userId(USER_ID)
                .title(request.title())
                .priority(request.priority())
                .scheduledDate(request.scheduledDate())
                .dueDate(request.dueDate())
                .carryForward(true)
                .status(Task.TaskStatus.PENDING)
                .createdAt(OffsetDateTime.now())
                .updatedAt(OffsetDateTime.now())
                .build();

        when(taskRepository.save(any())).thenReturn(saved);

        TaskResponse response = taskService.createTask(request);

        assertThat(response.title()).isEqualTo("Buy groceries");
        assertThat(response.carryForward()).isTrue();
        assertThat(response.status()).isEqualTo(Task.TaskStatus.PENDING);
    }

    @Test
    void completeTask_shouldSetStatusAndTimestamp() {
        UUID taskId = UUID.randomUUID();
        Task task = Task.builder()
                .id(taskId).userId(USER_ID).title("Test")
                .status(Task.TaskStatus.PENDING).carryForward(true)
                .createdAt(OffsetDateTime.now()).updatedAt(OffsetDateTime.now())
                .build();

        when(taskRepository.findByIdAndUserId(taskId, USER_ID)).thenReturn(Optional.of(task));
        when(taskRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse result = taskService.completeTask(taskId);

        assertThat(result.status()).isEqualTo(Task.TaskStatus.COMPLETED);
        assertThat(result.completedAt()).isNotNull();
    }

    @Test
    void completeTask_alreadyCompleted_shouldThrow() {
        UUID taskId = UUID.randomUUID();
        Task task = Task.builder()
                .id(taskId).userId(USER_ID).title("Test")
                .status(Task.TaskStatus.COMPLETED)
                .completedAt(OffsetDateTime.now())
                .createdAt(OffsetDateTime.now()).updatedAt(OffsetDateTime.now())
                .build();

        when(taskRepository.findByIdAndUserId(taskId, USER_ID)).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.completeTask(taskId))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already completed");
    }

    @Test
    void getPendingTasksForDate_carryForwardLogic() {
        LocalDate today = LocalDate.now();
        Task overdue = Task.builder()
                .id(UUID.randomUUID()).userId(USER_ID)
                .title("Overdue task")
                .scheduledDate(today.minusDays(3))
                .carryForward(true)
                .status(Task.TaskStatus.PENDING)
                .createdAt(OffsetDateTime.now()).updatedAt(OffsetDateTime.now())
                .build();

        when(taskRepository.findPendingTasksForDate(USER_ID, today)).thenReturn(List.of(overdue));

        List<TaskResponse> tasks = taskService.getPendingTasksForToday();

        assertThat(tasks).hasSize(1);
        assertThat(tasks.get(0).title()).isEqualTo("Overdue task");
    }

    @Test
    void deleteTask_notOwned_shouldThrow() {
        UUID taskId = UUID.randomUUID();
        when(taskRepository.existsByIdAndUserId(taskId, USER_ID)).thenReturn(false);

        assertThatThrownBy(() -> taskService.deleteTask(taskId))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void isVisibleOnDate_carryForwardDisabled_onlyShowsOnScheduledDate() {
        Task task = Task.builder()
                .id(UUID.randomUUID()).userId(USER_ID).title("T")
                .scheduledDate(LocalDate.of(2024, 1, 10))
                .carryForward(false)
                .status(Task.TaskStatus.PENDING)
                .build();

        assertThat(task.isVisibleOnDate(LocalDate.of(2024, 1, 10))).isTrue();
        assertThat(task.isVisibleOnDate(LocalDate.of(2024, 1, 11))).isFalse();
    }

    @Test
    void isVisibleOnDate_carryForwardEnabled_visibleOnAllSubsequentDays() {
        Task task = Task.builder()
                .id(UUID.randomUUID()).userId(USER_ID).title("T")
                .scheduledDate(LocalDate.of(2024, 1, 10))
                .carryForward(true)
                .status(Task.TaskStatus.PENDING)
                .build();

        assertThat(task.isVisibleOnDate(LocalDate.of(2024, 1, 10))).isTrue();
        assertThat(task.isVisibleOnDate(LocalDate.of(2024, 1, 15))).isTrue();
        assertThat(task.isVisibleOnDate(LocalDate.of(2024, 1, 9))).isFalse();
    }

    @Test
    void completedTask_notVisibleOnDate() {
        Task task = Task.builder()
                .id(UUID.randomUUID()).userId(USER_ID).title("T")
                .scheduledDate(LocalDate.now().minusDays(1))
                .carryForward(true)
                .status(Task.TaskStatus.COMPLETED)
                .completedAt(OffsetDateTime.now())
                .build();

        assertThat(task.isVisibleOnDate(LocalDate.now())).isFalse();
    }
}
