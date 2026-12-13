package com.daypilot.controller;

import com.daypilot.dto.response.TaskItemResponse;
import com.daypilot.entity.TaskItem;
import com.daypilot.repository.TaskItemRepository;
import com.daypilot.repository.TaskRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/tasks/{taskId}/items")
@RequiredArgsConstructor
public class TaskItemController {

    private final TaskItemRepository taskItemRepository;
    private final TaskRepository taskRepository;

    @GetMapping
    public List<TaskItemResponse> getItems(@PathVariable UUID taskId) {
        return taskItemRepository.findByTaskIdOrderByPositionAsc(taskId)
                .stream().map(TaskItemResponse::from).toList();
    }

    @PostMapping
    @Transactional
    public TaskItemResponse addItem(@PathVariable UUID taskId,
                                    @RequestBody Map<String, String> body) {
        String userId = SecurityUtils.getCurrentUserId();
        int position = taskItemRepository.countByTaskId(taskId);
        TaskItem item = TaskItem.builder()
                .taskId(taskId)
                .userId(userId)
                .title(body.get("title"))
                .completed(false)
                .position(position)
                .build();
        return TaskItemResponse.from(taskItemRepository.save(item));
    }

    @PatchMapping("/{itemId}/toggle")
    @Transactional
    public TaskItemResponse toggleItem(@PathVariable UUID taskId,
                                       @PathVariable UUID itemId) {
        String userId = SecurityUtils.getCurrentUserId();
        TaskItem item = taskItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new RuntimeException("Item not found"));
        item.setCompleted(!item.isCompleted());
        return TaskItemResponse.from(taskItemRepository.save(item));
    }

    @DeleteMapping("/{itemId}")
    @Transactional
    public ResponseEntity<Void> deleteItem(@PathVariable UUID taskId,
                                           @PathVariable UUID itemId) {
        String userId = SecurityUtils.getCurrentUserId();
        TaskItem item = taskItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new RuntimeException("Item not found"));
        taskItemRepository.delete(item);
        return ResponseEntity.noContent().build();
    }
}
