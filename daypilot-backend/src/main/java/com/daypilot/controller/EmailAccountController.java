package com.daypilot.controller;

import com.daypilot.dto.request.CreateEmailAccountRequest;
import com.daypilot.dto.response.EmailAccountResponse;
import com.daypilot.dto.response.EmailItemResponse;
import com.daypilot.dto.response.TaskResponse;
import com.daypilot.entity.Task;
import com.daypilot.service.EmailAccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/email-accounts")
@RequiredArgsConstructor
public class EmailAccountController {

    private final EmailAccountService emailAccountService;

    @GetMapping
    public List<EmailAccountResponse> getAccounts() {
        return emailAccountService.getAccounts();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmailAccountResponse addAccount(@RequestBody @Valid CreateEmailAccountRequest request) {
        return emailAccountService.addAccount(request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccount(@PathVariable UUID id) {
        emailAccountService.deleteAccount(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/toggle")
    public EmailAccountResponse toggleAccount(@PathVariable UUID id) {
        return emailAccountService.toggleAccount(id);
    }

    @GetMapping("/emails")
    public List<EmailItemResponse> getAllEmails(@RequestParam(defaultValue = "0") int page) {
        return emailAccountService.getAllEmails(page);
    }

    @GetMapping("/emails/actionable")
    public List<EmailItemResponse> getActionableEmails() {
        return emailAccountService.getActionableEmails();
    }

    @GetMapping("/{accountId}/emails")
    public List<EmailItemResponse> getEmailsByAccount(@PathVariable UUID accountId) {
        return emailAccountService.getEmailsByAccount(accountId);
    }

    @PatchMapping("/emails/{emailId}/archive")
    public ResponseEntity<Void> archiveEmail(@PathVariable UUID emailId) {
        emailAccountService.archiveEmailItem(emailId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/emails/{emailId}/create-task")
    public ResponseEntity<Map<String, UUID>> createTaskFromEmail(@PathVariable UUID emailId) {
        Task task = emailAccountService.createTaskFromEmail(emailId);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("taskId", task.getId()));
    }

    @GetMapping("/emails/count-actionable")
    public Map<String, Long> countActionable() {
        return Map.of("count", emailAccountService.countActionableEmails());
    }
}
