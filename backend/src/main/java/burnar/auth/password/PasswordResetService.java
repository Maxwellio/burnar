package burnar.auth.password;

import burnar.admin.user.dto.AdminUserDetailDto;
import burnar.admin.user.service.AdminUserService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.sql.CallableStatement;
import java.sql.Connection;

/**
 * Одноразовая ссылка сброса: админ выпускает токен, пользователь задаёт пароль и получает сессию.
 * В базе хранится только хеш. Старый пароль остаётся рабочим, пока ссылка не использована.
 */
@Service
public class PasswordResetService {

    public static final String INVALID_LINK = "Ссылка недействительна или уже использована";
    public static final String EXPIRED_LINK = "Срок ссылки истёк";
    public static final String DISABLED_ACCOUNT = "Учётная запись отключена";
    public static final String NO_ACCOUNT = "У выбранного человека нет учётной записи";
    public static final int MAX_TOKEN_LENGTH = 200;

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);

    private final AdminUserService adminUserService;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public PasswordResetService(
            AdminUserService adminUserService,
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate) {
        this.adminUserService = adminUserService;
        this.userDetailsService = userDetailsService;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    /** Сырой токен возвращается один раз. Повторный вызов затирает предыдущую ссылку. */
    @Transactional
    public String issue(int peopleId) {
        AdminUserDetailDto user = adminUserService.getUser(peopleId);
        if (user.getUsersId() == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, NO_ACCOUNT);
        }
        String rawToken = ResetTokens.newRawToken();
        String tokenHash = ResetTokens.sha256Hex(rawToken);
        jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL burnar.issue_password_reset(?, ?)")) {
                cs.setInt(1, user.getUsersId());
                cs.setString(2, tokenHash);
                cs.execute();
            }
            return null;
        });
        return rawToken;
    }

    /**
     * Проверяет токен, пишет новый пароль и открывает сессию этого пользователя.
     * Ошибка после записи откатывает транзакцию, ссылка остаётся годной.
     */
    @Transactional
    public void complete(
            String rawToken,
            String newPassword,
            HttpServletRequest request,
            HttpServletResponse response) {
        String token = trimToNull(rawToken);
        if (token == null || token.length() > MAX_TOKEN_LENGTH) {
            throw new IllegalArgumentException(INVALID_LINK);
        }
        String password = trimToNull(newPassword);
        PasswordPolicy.validate(password);

        String oraName = consume(token, passwordEncoder.encode(password));
        UserDetails userDetails = loadActiveUser(oraName);
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities());
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        request.getSession(true);
        new HttpSessionSecurityContextRepository().saveContext(context, request, response);
    }

    private String consume(String rawToken, String passwordHash) {
        try {
            String oraName = jdbcTemplate.queryForObject(
                    "SELECT burnar.consume_password_reset(?, ?)",
                    String.class,
                    ResetTokens.sha256Hex(rawToken),
                    passwordHash);
            if (oraName == null || oraName.isBlank()) {
                throw new IllegalArgumentException(INVALID_LINK);
            }
            return oraName;
        } catch (DataAccessException ex) {
            throw new IllegalArgumentException(messageFor(ex), ex);
        }
    }

    private UserDetails loadActiveUser(String oraName) {
        try {
            return userDetailsService.loadUserByUsername(oraName);
        } catch (UsernameNotFoundException ex) {
            throw new IllegalStateException("Не удалось войти после смены пароля", ex);
        }
    }

    private static String messageFor(DataAccessException ex) {
        String message = ex.getMostSpecificCause().getMessage();
        if (message != null && message.contains("-20012")) {
            return EXPIRED_LINK;
        }
        if (message != null && message.contains("-20013")) {
            return DISABLED_ACCOUNT;
        }
        if (message != null && message.contains("-20011")) {
            return INVALID_LINK;
        }
        log.warn("Password reset consume failed", ex);
        return INVALID_LINK;
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
