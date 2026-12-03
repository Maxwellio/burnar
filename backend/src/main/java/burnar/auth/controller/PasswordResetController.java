package burnar.auth.controller;

import burnar.auth.dto.PasswordResetRequestDto;
import burnar.auth.password.PasswordResetService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.util.Map;

/**
 * Публичная установка пароля по ссылке. Ошибки — 400, чтобы страница не уходила на /login.
 * Успех создаёт JSESSIONID и дальше SPA открывает главную.
 */
@RestController
@RequestMapping("/api/password-reset")
public class PasswordResetController {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetController.class);

    private final PasswordResetService passwordResetService;

    public PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> reset(
            @RequestBody PasswordResetRequestDto body,
            HttpServletRequest request,
            HttpServletResponse response) {
        try {
            String token = body == null ? null : body.getToken();
            String newPassword = body == null ? null : body.getNewPassword();
            passwordResetService.complete(token, newPassword, request, response);
            return ResponseEntity.ok(Map.of("ok", true));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        } catch (RuntimeException ex) {
            log.error("Password reset failed", ex);
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Не удалось завершить сброс пароля. Попробуйте ещё раз."));
        }
    }
}
