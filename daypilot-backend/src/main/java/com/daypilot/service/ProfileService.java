package com.daypilot.service;

import com.daypilot.dto.request.UpdateProfileRequest;
import com.daypilot.dto.response.ProfileResponse;
import com.daypilot.entity.UserProfile;
import com.daypilot.repository.*;
import com.daypilot.repository.VehicleRepository;
import com.daypilot.repository.FuelLogRepository;
import com.daypilot.repository.ServiceLogRepository;
import com.daypilot.repository.JournalEntryRepository;
import com.daypilot.repository.BankAccountRepository;
import com.daypilot.repository.CreditCardRepository;
import com.daypilot.repository.LoanRepository;
import com.daypilot.repository.SalaryProfileRepository;
import com.daypilot.repository.FinanceTransactionRepository;
import com.daypilot.repository.DebtSliceRepository;
import com.daypilot.util.SecurityUtils;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProfileService {

    private final UserProfileRepository profileRepository;
    private final TaskRepository taskRepository;
    private final HabitRepository habitRepository;
    private final HabitCompletionRepository habitCompletionRepository;
    private final NoteRepository noteRepository;
    private final CalendarEventRepository calendarEventRepository;
    private final EmailAccountRepository emailAccountRepository;
    private final EmailItemRepository emailItemRepository;
    private final PushSubscriptionRepository pushSubscriptionRepository;
    private final NotificationLogRepository notificationLogRepository;
    private final DocumentRepository documentRepository;
    private final DocumentFolderRepository documentFolderRepository;
    private final VehicleRepository vehicleRepository;
    private final FuelLogRepository fuelLogRepository;
    private final ServiceLogRepository serviceLogRepository;
    private final JournalEntryRepository journalEntryRepository;
    private final FinanceTransactionRepository financeTransactionRepository;
    private final BankAccountRepository bankAccountRepository;
    private final CreditCardRepository creditCardRepository;
    private final LoanRepository loanRepository;
    private final SalaryProfileRepository salaryProfileRepository;
    private final DebtSliceRepository debtSliceRepository;

    public ProfileResponse getProfile() {
        String userId = SecurityUtils.getCurrentUserId();
        UserProfile profile = profileRepository.findById(userId)
                .orElseGet(() -> createDefaultProfile(userId));
        return ProfileResponse.from(profile);
    }

    @Transactional
    public ProfileResponse updateProfile(UpdateProfileRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        UserProfile profile = profileRepository.findById(userId)
                .orElseGet(() -> createDefaultProfile(userId));

        if (request.fullName() != null) profile.setFullName(request.fullName());
        if (request.timezone() != null) profile.setTimezone(request.timezone());
        if (request.theme() != null) profile.setTheme(request.theme());
        if (request.avatarUrl() != null) profile.setAvatarUrl(request.avatarUrl());

        return ProfileResponse.from(profileRepository.save(profile));
    }

    @Transactional
    public ProfileResponse ensureProfile(String userId, String email) {
        return profileRepository.findById(userId)
                .map(ProfileResponse::from)
                .orElseGet(() -> {
                    UserProfile profile = UserProfile.builder()
                            .id(userId)
                            .email(email)
                            .build();
                    return ProfileResponse.from(profileRepository.save(profile));
                });
    }

    @Transactional
    public void deleteAccount() {
        String userId = SecurityUtils.getCurrentUserId();
        // Delete in dependency order
        notificationLogRepository.deleteByUserId(userId);
        pushSubscriptionRepository.deleteByUserId(userId);
        emailItemRepository.deleteByUserId(userId);
        emailAccountRepository.deleteByUserId(userId);
        calendarEventRepository.deleteByUserId(userId);
        noteRepository.deleteByUserId(userId);
        habitCompletionRepository.deleteByUserId(userId);
        habitRepository.deleteByUserId(userId);
        taskRepository.deleteByUserId(userId);
        documentRepository.deleteByUserId(userId);
        documentFolderRepository.deleteByUserId(userId);
        fuelLogRepository.deleteByUserId(userId);
        serviceLogRepository.deleteByUserId(userId);
        vehicleRepository.deleteByUserId(userId);
        journalEntryRepository.deleteByUserId(userId);
        financeTransactionRepository.deleteByUserId(userId);
        bankAccountRepository.deleteByUserId(userId);
        creditCardRepository.deleteByUserId(userId);
        loanRepository.deleteByUserId(userId);
        salaryProfileRepository.deleteByUserId(userId);
        debtSliceRepository.deleteByUserId(UUID.fromString(userId));
        profileRepository.deleteById(userId);
    }

    private UserProfile createDefaultProfile(String userId) {
        String email = SecurityUtils.getCurrentUserEmail();
        UserProfile profile = UserProfile.builder()
                .id(userId)
                .email(email != null ? email : "")
                .build();
        return profileRepository.save(profile);
    }
}
