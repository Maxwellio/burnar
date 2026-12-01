package burnar.auth.dto;

/**
 * Тело POST /api/password-reset: сырой токен из ссылки и новый пароль.
 */
public class PasswordResetRequestDto {

    private String token;
    private String newPassword;

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getNewPassword() {
        return newPassword;
    }

    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }
}
