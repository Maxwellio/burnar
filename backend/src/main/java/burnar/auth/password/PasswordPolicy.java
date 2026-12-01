package burnar.auth.password;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Правила нового пароля: длина, регистр (латиница или кириллица, включая Ё/ё),
 * цифра и спецсимвол. Русская буква спецсимволом не считается.
 */
public final class PasswordPolicy {

    public static final int MIN_LENGTH = 14;

    public static final String REQUIREMENTS_MESSAGE =
            "Пароль должен содержать минимум 14 символов, заглавную и строчную букву "
                    + "(латиница или кириллица), цифру и спецсимвол";

    private static final Pattern UPPERCASE = Pattern.compile("[A-ZА-ЯЁ]");
    private static final Pattern LOWERCASE = Pattern.compile("[a-zа-яё]");
    private static final Pattern DIGIT = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL = Pattern.compile("[^A-Za-zА-Яа-яЁё0-9]");

    private PasswordPolicy() {
    }

    public static boolean isValid(String password) {
        return missingCriteria(password).isEmpty();
    }

    public static List<String> missingCriteria(String password) {
        String value = password == null ? "" : password;
        List<String> missing = new ArrayList<>();
        if (value.length() < MIN_LENGTH) {
            missing.add("минимум 14 символов");
        }
        if (!UPPERCASE.matcher(value).find()) {
            missing.add("заглавная латинская или русская буква");
        }
        if (!LOWERCASE.matcher(value).find()) {
            missing.add("строчная латинская или русская буква");
        }
        if (!DIGIT.matcher(value).find()) {
            missing.add("минимум 1 цифра 0-9");
        }
        if (!SPECIAL.matcher(value).find()) {
            missing.add("минимум 1 спецсимвол");
        }
        return missing;
    }

    public static void validate(String password) {
        if (!isValid(password)) {
            throw new IllegalArgumentException(REQUIREMENTS_MESSAGE);
        }
    }
}
