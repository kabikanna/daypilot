package com.daypilot.dto.request;

import com.daypilot.entity.EmailAccount;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateEmailAccountRequest(
        String displayName,
        @NotBlank @Email String emailAddress,
        EmailAccount.EmailProvider provider,
        String imapHost,
        Integer imapPort,
        Boolean imapSsl,
        @NotBlank String username,
        @NotBlank String password
) {}
