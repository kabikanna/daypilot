package com.daypilot.controller;

import com.daypilot.entity.*;
import com.daypilot.service.FinanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/finance")
@RequiredArgsConstructor
public class FinanceController {

    private final FinanceService financeService;

    // Overview
    @GetMapping("/overview")
    public Map<String, Object> overview(
            @RequestParam(defaultValue = "0") int year,
            @RequestParam(defaultValue = "0") int month) {
        LocalDate now = LocalDate.now();
        return financeService.getMonthlyOverview(
            year == 0 ? now.getYear()  : year,
            month == 0 ? now.getMonthValue() : month);
    }

    // Bank Accounts
    @GetMapping("/bank-accounts")
    public List<BankAccount> getBankAccounts() { return financeService.getBankAccounts(); }

    @PostMapping("/bank-accounts")
    public BankAccount createBankAccount(@RequestBody Map<String, Object> body) {
        return financeService.createBankAccount(body);
    }

    @PutMapping("/bank-accounts/{id}")
    public BankAccount updateBankAccount(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        return financeService.updateBankAccount(id, body);
    }

    @DeleteMapping("/bank-accounts/{id}")
    public ResponseEntity<Void> deleteBankAccount(@PathVariable UUID id) {
        financeService.deleteBankAccount(id);
        return ResponseEntity.noContent().build();
    }

    // Credit Cards
    @GetMapping("/credit-cards")
    public List<CreditCard> getCreditCards() { return financeService.getCreditCards(); }

    @PostMapping("/credit-cards")
    public CreditCard createCreditCard(@RequestBody Map<String, Object> body) {
        return financeService.createCreditCard(body);
    }

    @PutMapping("/credit-cards/{id}")
    public CreditCard updateCreditCard(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        return financeService.updateCreditCard(id, body);
    }

    @DeleteMapping("/credit-cards/{id}")
    public ResponseEntity<Void> deleteCreditCard(@PathVariable UUID id) {
        financeService.deleteCreditCard(id);
        return ResponseEntity.noContent().build();
    }

    // Loans
    @GetMapping("/loans")
    public List<Loan> getLoans() { return financeService.getLoans(); }

    @PostMapping("/loans")
    public Loan createLoan(@RequestBody Map<String, Object> body) {
        return financeService.createLoan(body);
    }

    @PutMapping("/loans/{id}")
    public Loan updateLoan(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        return financeService.updateLoan(id, body);
    }

    @DeleteMapping("/loans/{id}")
    public ResponseEntity<Void> deleteLoan(@PathVariable UUID id) {
        financeService.deleteLoan(id);
        return ResponseEntity.noContent().build();
    }

    // Salary
    @GetMapping("/salary")
    public SalaryProfile getSalary() { return financeService.getSalaryProfile(); }

    @PutMapping("/salary")
    public SalaryProfile saveSalary(@RequestBody Map<String, Object> body) {
        return financeService.saveSalaryProfile(body);
    }

    // Transactions
    @GetMapping("/transactions")
    public List<FinanceTransaction> getTransactions(
            @RequestParam(defaultValue = "0") int year,
            @RequestParam(defaultValue = "0") int month) {
        LocalDate now = LocalDate.now();
        return financeService.getTransactions(
            year == 0 ? now.getYear()  : year,
            month == 0 ? now.getMonthValue() : month);
    }

    @PostMapping("/transactions")
    public FinanceTransaction createTransaction(@RequestBody Map<String, Object> body) {
        return financeService.createTransaction(body);
    }

    @PutMapping("/transactions/{id}")
    public FinanceTransaction updateTransaction(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        return financeService.updateTransaction(id, body);
    }

    @DeleteMapping("/transactions/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable UUID id) {
        financeService.deleteTransaction(id);
        return ResponseEntity.noContent().build();
    }
}
