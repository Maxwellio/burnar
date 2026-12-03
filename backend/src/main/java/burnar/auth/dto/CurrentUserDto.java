package burnar.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/**
 * Ответ GET /api/current-user для SPA (AuthContext).
 * isFirstLogin === true удерживает пользователя на форме смены пароля.
 */
public class CurrentUserDto {

    private final String username;
    private final List<String> roles;
    private final Integer userId;
    private final Boolean isFirstLogin;

    public CurrentUserDto(String username, List<String> roles, Integer userId, Boolean isFirstLogin) {
        this.username = username;
        this.roles = roles != null ? List.copyOf(roles) : List.of();
        this.userId = userId;
        this.isFirstLogin = isFirstLogin;
    }

    public String getUsername() {
        return username;
    }

    public List<String> getRoles() {
        return roles;
    }

    public Integer getUserId() {
        return userId;
    }

    @JsonProperty("isFirstLogin")
    public Boolean getIsFirstLogin() {
        return isFirstLogin;
    }
}
