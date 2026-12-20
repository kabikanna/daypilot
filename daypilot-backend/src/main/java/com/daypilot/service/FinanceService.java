package com.daypilot.service;

import com.daypilot.entity.*;
import com.daypilot.repository.*;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FinanceService {

    private final BankAccountRepository bankAccountRepo;
    private final CreditCardRepository creditCardRepo;
    private final LoanRepository loanRepo;
    private final SalaryProfileRepository salaryProfileRepo;
    private final FinanceTransactionRepository transactionRepo;

    // ── Bank Accounts ─────────────────────────────────────────────

    public List<BankAccount> getBankAccounts() {
        return bankAccountRepo.findByUserIdOrderByIsPrimaryDescCreatedAtAsc(SecurityUtils.getCurrentUserId());
    }

    @Transactional
    public BankAccount createBankAccount(Map<String, Object> b) {
        return bankAccountRepo.save(BankAccount.builder()
            .userId(SecurityUtils.getCurrentUserId())
            .bankName((String) b.get("bankName"))
            .accountName((String) b.get("accountName"))
            .accountType(str(b, "accountType", "SAVINGS"))
            .lastFourDigits((String) b.get("lastFourDigits"))
            .balance(decimal(b, "balance", BigDecimal.ZERO))
            .isPrimary(bool(b, "isPrimary", false))
            .build());
    }

    @Transactional
    public BankAccount updateBankAccount(UUID id, Map<String, Object> b) {
        BankAccount a = bankAccountRepo.findById(id).orElseThrow();
        if (!a.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        if (b.containsKey("bankName"))       a.setBankName((String) b.get("bankName"));
        if (b.containsKey("accountName"))    a.setAccountName((String) b.get("accountName"));
        if (b.containsKey("accountType"))    a.setAccountType((String) b.get("accountType"));
        if (b.containsKey("lastFourDigits")) a.setLastFourDigits((String) b.get("lastFourDigits"));
        if (b.containsKey("balance"))        a.setBalance(decimal(b, "balance", a.getBalance()));
        if (b.containsKey("isPrimary"))      a.setPrimary(bool(b, "isPrimary", a.isPrimary()));
        return bankAccountRepo.save(a);
    }

    @Transactional
    public void deleteBankAccount(UUID id) {
        BankAccount a = bankAccountRepo.findById(id).orElseThrow();
        if (!a.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        bankAccountRepo.delete(a);
    }

    // ── Credit Cards ──────────────────────────────────────────────

    public List<CreditCard> getCreditCards() {
        return creditCardRepo.findByUserIdOrderByCreatedAtAsc(SecurityUtils.getCurrentUserId());
    }

    @Transactional
    public CreditCard createCreditCard(Map<String, Object> b) {
        return creditCardRepo.save(CreditCard.builder()
            .userId(SecurityUtils.getCurrentUserId())
            .bankName((String) b.get("bankName"))
            .cardName((String) b.get("cardName"))
            .lastFourDigits((String) b.get("lastFourDigits"))
            .creditLimit(decimal(b, "creditLimit", BigDecimal.ZERO))
            .currentBalance(decimal(b, "currentBalance", BigDecimal.ZERO))
            .statementDay(intVal(b, "statementDay"))
            .dueDay(intVal(b, "dueDay"))
            .minimumDue(decimal(b, "minimumDue", BigDecimal.ZERO))
            .build());
    }

    @Transactional
    public CreditCard updateCreditCard(UUID id, Map<String, Object> b) {
        CreditCard c = creditCardRepo.findById(id).orElseThrow();
        if (!c.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        if (b.containsKey("bankName"))       c.setBankName((String) b.get("bankName"));
        if (b.containsKey("cardName"))       c.setCardName((String) b.get("cardName"));
        if (b.containsKey("lastFourDigits")) c.setLastFourDigits((String) b.get("lastFourDigits"));
        if (b.containsKey("creditLimit"))    c.setCreditLimit(decimal(b, "creditLimit", c.getCreditLimit()));
        if (b.containsKey("currentBalance")) c.setCurrentBalance(decimal(b, "currentBalance", c.getCurrentBalance()));
        if (b.containsKey("statementDay"))   c.setStatementDay(intVal(b, "statementDay"));
        if (b.containsKey("dueDay"))         c.setDueDay(intVal(b, "dueDay"));
        if (b.containsKey("minimumDue"))     c.setMinimumDue(decimal(b, "minimumDue", c.getMinimumDue()));
        return creditCardRepo.save(c);
    }

    @Transactional
    public void deleteCreditCard(UUID id) {
        CreditCard c = creditCardRepo.findById(id).orElseThrow();
        if (!c.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        creditCardRepo.delete(c);
    }

    // ── Loans ─────────────────────────────────────────────────────

    public List<Loan> getLoans() {
        return loanRepo.findByUserIdOrderByCreatedAtAsc(SecurityUtils.getCurrentUserId());
    }

    @Transactional
    public Loan createLoan(Map<String, Object> b) {
        return loanRepo.save(Loan.builder()
            .userId(SecurityUtils.getCurrentUserId())
            .loanType(str(b, "loanType", "PERSONAL"))
            .lenderName((String) b.get("lenderName"))
            .principalAmount(decimal(b, "principalAmount", BigDecimal.ZERO))
            .outstandingBalance(decimal(b, "outstandingBalance", BigDecimal.ZERO))
            .interestRate(decimal(b, "interestRate", null))
            .emiAmount(decimal(b, "emiAmount", BigDecimal.ZERO))
            .emiDay(intVal(b, "emiDay"))
            .startDate(b.get("startDate") != null ? LocalDate.parse((String) b.get("startDate")) : null)
            .endDate(b.get("endDate") != null ? LocalDate.parse((String) b.get("endDate")) : null)
            .build());
    }

    @Transactional
    public Loan updateLoan(UUID id, Map<String, Object> b) {
        Loan l = loanRepo.findById(id).orElseThrow();
        if (!l.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        if (b.containsKey("loanType"))          l.setLoanType((String) b.get("loanType"));
        if (b.containsKey("lenderName"))        l.setLenderName((String) b.get("lenderName"));
        if (b.containsKey("principalAmount"))   l.setPrincipalAmount(decimal(b, "principalAmount", l.getPrincipalAmount()));
        if (b.containsKey("outstandingBalance")) l.setOutstandingBalance(decimal(b, "outstandingBalance", l.getOutstandingBalance()));
        if (b.containsKey("interestRate"))      l.setInterestRate(decimal(b, "interestRate", l.getInterestRate()));
        if (b.containsKey("emiAmount"))         l.setEmiAmount(decimal(b, "emiAmount", l.getEmiAmount()));
        if (b.containsKey("emiDay"))            l.setEmiDay(intVal(b, "emiDay"));
        if (b.containsKey("startDate"))         l.setStartDate(b.get("startDate") != null ? LocalDate.parse((String) b.get("startDate")) : null);
        if (b.containsKey("endDate"))           l.setEndDate(b.get("endDate") != null ? LocalDate.parse((String) b.get("endDate")) : null);
        return loanRepo.save(l);
    }

    @Transactional
    public void deleteLoan(UUID id) {
        Loan l = loanRepo.findById(id).orElseThrow();
        if (!l.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        loanRepo.delete(l);
    }

    // ── Salary ────────────────────────────────────────────────────

    public SalaryProfile getSalaryProfile() {
        return salaryProfileRepo.findByUserId(SecurityUtils.getCurrentUserId())
            .orElse(SalaryProfile.builder().userId(SecurityUtils.getCurrentUserId())
                .grossSalary(BigDecimal.ZERO).basicSalary(BigDecimal.ZERO)
                .hra(BigDecimal.ZERO).da(BigDecimal.ZERO).specialAllowance(BigDecimal.ZERO)
                .pfDeduction(BigDecimal.ZERO).incomeTaxTds(BigDecimal.ZERO)
                .professionalTax(BigDecimal.ZERO).otherDeductions(BigDecimal.ZERO)
                .netSalary(BigDecimal.ZERO).creditDay(1).build());
    }

    @Transactional
    public SalaryProfile saveSalaryProfile(Map<String, Object> b) {
        SalaryProfile s = salaryProfileRepo.findByUserId(SecurityUtils.getCurrentUserId())
            .orElse(SalaryProfile.builder().userId(SecurityUtils.getCurrentUserId()).build());
        if (b.containsKey("employerName"))    s.setEmployerName((String) b.get("employerName"));
        if (b.containsKey("grossSalary"))     s.setGrossSalary(decimal(b, "grossSalary", BigDecimal.ZERO));
        if (b.containsKey("basicSalary"))     s.setBasicSalary(decimal(b, "basicSalary", BigDecimal.ZERO));
        if (b.containsKey("hra"))             s.setHra(decimal(b, "hra", BigDecimal.ZERO));
        if (b.containsKey("da"))              s.setDa(decimal(b, "da", BigDecimal.ZERO));
        if (b.containsKey("specialAllowance")) s.setSpecialAllowance(decimal(b, "specialAllowance", BigDecimal.ZERO));
        if (b.containsKey("pfDeduction"))     s.setPfDeduction(decimal(b, "pfDeduction", BigDecimal.ZERO));
        if (b.containsKey("incomeTaxTds"))    s.setIncomeTaxTds(decimal(b, "incomeTaxTds", BigDecimal.ZERO));
        if (b.containsKey("professionalTax")) s.setProfessionalTax(decimal(b, "professionalTax", BigDecimal.ZERO));
        if (b.containsKey("otherDeductions")) s.setOtherDeductions(decimal(b, "otherDeductions", BigDecimal.ZERO));
        if (b.containsKey("netSalary"))       s.setNetSalary(decimal(b, "netSalary", BigDecimal.ZERO));
        if (b.containsKey("creditDay"))       s.setCreditDay(intVal(b, "creditDay"));
        return salaryProfileRepo.save(s);
    }

    // ── Transactions ──────────────────────────────────────────────

    public List<FinanceTransaction> getTransactions(int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return transactionRepo.findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
            SecurityUtils.getCurrentUserId(), start, end);
    }

    @Transactional
    public FinanceTransaction createTransaction(Map<String, Object> b) {
        return transactionRepo.save(FinanceTransaction.builder()
            .userId(SecurityUtils.getCurrentUserId())
            .type((String) b.get("type"))
            .category((String) b.get("category"))
            .amount(decimal(b, "amount", BigDecimal.ZERO))
            .transactionDate(LocalDate.parse((String) b.get("transactionDate")))
            .description((String) b.get("description"))
            .paymentMethod(str(b, "paymentMethod", "UPI"))
            .bankAccountId(b.get("bankAccountId") != null ? UUID.fromString((String) b.get("bankAccountId")) : null)
            .creditCardId(b.get("creditCardId") != null ? UUID.fromString((String) b.get("creditCardId")) : null)
            .build());
    }

    @Transactional
    public FinanceTransaction updateTransaction(UUID id, Map<String, Object> b) {
        FinanceTransaction t = transactionRepo.findById(id).orElseThrow();
        if (!t.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        if (b.containsKey("type"))            t.setType((String) b.get("type"));
        if (b.containsKey("category"))        t.setCategory((String) b.get("category"));
        if (b.containsKey("amount"))          t.setAmount(decimal(b, "amount", t.getAmount()));
        if (b.containsKey("transactionDate")) t.setTransactionDate(LocalDate.parse((String) b.get("transactionDate")));
        if (b.containsKey("description"))     t.setDescription((String) b.get("description"));
        if (b.containsKey("paymentMethod"))   t.setPaymentMethod((String) b.get("paymentMethod"));
        return transactionRepo.save(t);
    }

    @Transactional
    public void deleteTransaction(UUID id) {
        FinanceTransaction t = transactionRepo.findById(id).orElseThrow();
        if (!t.getUserId().equals(SecurityUtils.getCurrentUserId())) throw new RuntimeException("Forbidden");
        transactionRepo.delete(t);
    }

    // ── Monthly Overview ──────────────────────────────────────────

    public Map<String, Object> getMonthlyOverview(int year, int month) {
        String userId = SecurityUtils.getCurrentUserId();
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());

        List<FinanceTransaction> txns = transactionRepo
            .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(userId, start, end);
        SalaryProfile salary = getSalaryProfile();
        List<CreditCard> cards = creditCardRepo.findByUserIdOrderByCreatedAtAsc(userId);
        List<Loan> loans = loanRepo.findByUserIdOrderByCreatedAtAsc(userId);

        BigDecimal totalIncome = txns.stream()
            .filter(t -> "INCOME".equals(t.getType()))
            .map(FinanceTransaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpenses = txns.stream()
            .filter(t -> "EXPENSE".equals(t.getType()))
            .map(FinanceTransaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> byCategory = txns.stream()
            .filter(t -> "EXPENSE".equals(t.getType()))
            .collect(Collectors.groupingBy(FinanceTransaction::getCategory,
                Collectors.reducing(BigDecimal.ZERO, FinanceTransaction::getAmount, BigDecimal::add)));

        BigDecimal net = salary.getNetSalary() != null ? salary.getNetSalary() : BigDecimal.ZERO;
        BigDecimal savings = net.subtract(totalExpenses);
        BigDecimal savingsRate = net.compareTo(BigDecimal.ZERO) > 0
            ? savings.multiply(BigDecimal.valueOf(100)).divide(net, 1, RoundingMode.HALF_UP)
            : BigDecimal.ZERO;

        // Upcoming dues in next 7 days
        LocalDate today = LocalDate.now();
        LocalDate in7 = today.plusDays(7);
        List<Map<String, Object>> dues = new ArrayList<>();

        for (CreditCard c : cards) {
            if (c.getDueDay() == null) continue;
            LocalDate due = nextOccurrence(today, c.getDueDay());
            if (!due.isAfter(in7)) {
                dues.add(Map.of("name", c.getCardName(), "amount", c.getCurrentBalance(),
                    "dueDate", due.toString(), "type", "credit_card",
                    "minimumDue", c.getMinimumDue()));
            }
        }
        for (Loan l : loans) {
            if (l.getEmiDay() == null) continue;
            LocalDate due = nextOccurrence(today, l.getEmiDay());
            if (!due.isAfter(in7)) {
                dues.add(Map.of("name", l.getLenderName() + " (" + l.getLoanType() + ")",
                    "amount", l.getEmiAmount(), "dueDate", due.toString(), "type", "loan"));
            }
        }
        dues.sort(Comparator.comparing(d -> (String) d.get("dueDate")));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("netSalary", net);
        result.put("totalIncome", totalIncome);
        result.put("totalExpenses", totalExpenses);
        result.put("savings", savings);
        result.put("savingsRate", savingsRate);
        result.put("expensesByCategory", byCategory);
        result.put("upcomingDues", dues);
        return result;
    }

    private LocalDate nextOccurrence(LocalDate from, int day) {
        int lastDayThisMonth = from.lengthOfMonth();
        int d = Math.min(day, lastDayThisMonth);
        LocalDate candidate = LocalDate.of(from.getYear(), from.getMonth(), d);
        if (!candidate.isBefore(from)) return candidate;
        LocalDate next = from.plusMonths(1);
        return LocalDate.of(next.getYear(), next.getMonth(), Math.min(day, next.lengthOfMonth()));
    }

    // ── Helpers ───────────────────────────────────────────────────

    private static String str(Map<String, Object> b, String key, String def) {
        Object v = b.get(key); return v != null ? (String) v : def;
    }
    private static boolean bool(Map<String, Object> b, String key, boolean def) {
        Object v = b.get(key); return v != null ? (Boolean) v : def;
    }
    private static Integer intVal(Map<String, Object> b, String key) {
        Object v = b.get(key);
        if (v == null) return null;
        if (v instanceof Number n) return n.intValue();
        return Integer.parseInt(v.toString());
    }
    private static BigDecimal decimal(Map<String, Object> b, String key, BigDecimal def) {
        Object v = b.get(key);
        if (v == null) return def;
        if (v instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        return new BigDecimal(v.toString());
    }
}
