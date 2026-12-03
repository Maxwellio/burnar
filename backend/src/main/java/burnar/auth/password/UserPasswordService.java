package burnar.auth.password;

import burnar.security.UserEntity;
import burnar.security.UserRepository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.sql.CallableStatement;
import java.sql.Connection;

/**
 * Смена пароля текущего пользователя.
 * Старый пароль сверяется с bcrypt здесь. В базу уходит уже готовый хеш
 * через burnar.set_user_password — старая change_password с get_hash не вызывается.
 */
@Service
public class UserPasswordService {

    public static final String REQUIRED_MESSAGE = "Текущий и новый пароль обязательны";
    public static final String WRONG_CURRENT_MESSAGE = "Текущий пароль указан неверно";
    public static final String USER_NOT_FOUND_MESSAGE = "Текущий пользователь не найден";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public UserPasswordService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    public void changePassword(String username, String oldPasswordRaw, String newPasswordRaw) {
        String oldPassword = trimToNull(oldPasswordRaw);
        String newPassword = trimToNull(newPasswordRaw);
        if (oldPassword == null || newPassword == null) {
            throw new IllegalArgumentException(REQUIRED_MESSAGE);
        }

        PasswordPolicy.validate(newPassword);

        UserEntity user = userRepository.findByOraName(username)
                .orElseThrow(() -> new IllegalStateException(USER_NOT_FOUND_MESSAGE));
        Integer userId = user.getUsersId();
        if (userId == null) {
            throw new IllegalStateException("Не удалось определить идентификатор пользователя");
        }

        if (!matchesStoredPassword(oldPassword, user.getPassword())) {
            throw new IllegalArgumentException(WRONG_CURRENT_MESSAGE);
        }

        String newPasswordHash = passwordEncoder.encode(newPassword);
        jdbcTemplate.execute((Connection conn) -> {
            try (CallableStatement cs = conn.prepareCall("CALL burnar.set_user_password(?, ?)")) {
                cs.setInt(1, userId);
                cs.setString(2, newPasswordHash);
                cs.execute();
            }
            return null;
        });
    }

    private boolean matchesStoredPassword(String rawPassword, String storedHash) {
        if (storedHash == null || storedHash.isBlank()) {
            return false;
        }
        try {
            return passwordEncoder.matches(rawPassword, storedHash);
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
