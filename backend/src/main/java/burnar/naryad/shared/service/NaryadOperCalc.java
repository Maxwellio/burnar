package burnar.naryad.shared.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.Locale;

/**
 * Правила расчёта операции и значения параметра без доступа к базе.
 * Непрерывное значение — {@code numeric(16,4)} в {@code zadanie_param.znach} /
 * {@code vipolnenie_param.znach}. Дискретный параметр хранит код {@code zn_dparam.key}.
 */
public final class NaryadOperCalc {

    public static final String CLOSED_MESSAGE = "Наряд закрыт от изменений";
    public static final String LOCKED_MESSAGE = "Работа заблокирована";
    public static final String NOT_LEAF_MESSAGE = "Расчёт доступен только для работы без вложенных";
    public static final String WRONG_TYPE_MESSAGE = "Расчёт доступен для комбинации и алгоритма";
    public static final String PARAMS_TYPE_MESSAGE = "Параметры этой работы нельзя изменить";
    public static final String NOT_EDITABLE_TYPE = "Параметр нельзя изменить";
    public static final String ZNACH_OUT_OF_RANGE = "Число слишком большое";
    public static final String VALUE_NOT_IN_LIST = "Значение не входит в список параметра";
    public static final String PARAM_NOT_FOUND = "Параметр операции не найден";
    public static final String NO_OPERLIFE = "У работы нет нормообразования";
    public static final String NO_IZMER = "Не задан измеритель наряда";
    public static final String FACT_TYPE_MESSAGE = "Факт этой работы нельзя изменить";
    public static final String NORM_TYPE_MESSAGE = "Норму этой работы нельзя изменить";
    public static final String NORM_NOT_FOUND = "Норма работы не найдена";
    public static final String FACT_RULE_MESSAGE = "Правило корреляции факта не разобрано";

    private static final String FACT_BECOMES_NEW = "result:=newfact";
    private static final String NORM_CAPPED_BY_OLD =
            "ifnewfact<oldnormathenresult:=newfactelseresult:=oldnorma";
    private static final String NORM_CAPPED_BY_HALF =
            "ifnewfact<0.5thenresult:=newfactelseresult:=0.5";
    private static final BigDecimal HALF_HOUR = new BigDecimal("0.5");

    private static final BigDecimal MINUTES_PER_HOUR = new BigDecimal("60");
    private static final int MINUTES_SCALE = 3;
    private static final int HOURS_SCALE = 2;
    /** numeric(9,3): модуль строго меньше 1 000 000. */
    private static final BigDecimal MINUTES_LIMIT = new BigDecimal("1000000");

    static final int ZNACH_SCALE = 4;
    /** numeric(16,4): не больше 12 знаков до запятой. */
    static final BigDecimal ZNACH_LIMIT = new BigDecimal("1000000000000");

    private NaryadOperCalc() {
    }

    public static boolean isCalculable(Integer type) {
        return type != null && (type == 79 || type == 80);
    }

    /** Первая причина, по которой расчёт нельзя запускать. null — можно. */
    public static String calcRefusal(boolean closed, boolean locked, boolean hasChildren, Integer type) {
        if (closed) {
            return CLOSED_MESSAGE;
        }
        if (locked) {
            return LOCKED_MESSAGE;
        }
        if (hasChildren) {
            return NOT_LEAF_MESSAGE;
        }
        if (!isCalculable(type)) {
            return WRONG_TYPE_MESSAGE;
        }
        return null;
    }

    /**
     * Факт пишется у открытой незаблокированной работы.
     * Блок (тип пустой) и тип 81 в ячейку не пускаются, как {@code trGrdNarSelectCell}.
     */
    public static String factRefusal(boolean closed, boolean locked, Integer type) {
        if (closed) {
            return CLOSED_MESSAGE;
        }
        if (locked) {
            return LOCKED_MESSAGE;
        }
        if (type == null || type == 81) {
            return FACT_TYPE_MESSAGE;
        }
        return null;
    }

    /** Ручная норма на объём — только открытое задание и тип 82. */
    public static String experimentalNormRefusal(boolean closed, Integer type) {
        if (closed) {
            return CLOSED_MESSAGE;
        }
        if (type == null || type != 82) {
            return NORM_TYPE_MESSAGE;
        }
        return null;
    }

    /** Часы с экрана в минуты {@code numeric(9,3)}. Пусто остаётся пустым. */
    public static BigDecimal hoursToMinutes(BigDecimal hours) {
        if (hours == null) {
            return null;
        }
        BigDecimal minutes = hours.multiply(MINUTES_PER_HOUR).setScale(MINUTES_SCALE, RoundingMode.HALF_UP);
        if (minutes.abs().compareTo(MINUTES_LIMIT) >= 0) {
            throw new IllegalArgumentException(ZNACH_OUT_OF_RANGE);
        }
        return minutes;
    }

    /** Как чтение дерева: {@code round(минуты / 60, 2)}. */
    public static BigDecimal minutesToHours(BigDecimal minutes) {
        if (minutes == null) {
            return null;
        }
        return minutes.divide(MINUTES_PER_HOUR, HOURS_SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Столбец {@code factkorr.fact}. Пустой скрипт оставляет введённый факт.
     * В таблице это всегда {@code result:=newfact}.
     */
    public static BigDecimal correlatedFact(String script, BigDecimal newFact) {
        if (script == null || script.isBlank()) {
            return newFact;
        }
        if (newFact == null || !FACT_BECOMES_NEW.equals(normalizeRule(script))) {
            throw new IllegalArgumentException(FACT_RULE_MESSAGE);
        }
        return newFact;
    }

    /**
     * Столбец {@code factkorr.norma}. Пустой скрипт норму не меняет.
     * Иначе норма становится фактом, не больше прежней нормы или не больше 0,5 часа.
     * Сравнение идёт в часах, как числа в гриде Delphi.
     */
    public static BigDecimal correlatedNorm(String script, BigDecimal oldNorma, BigDecimal newFact) {
        if (script == null || script.isBlank()) {
            return null;
        }
        if (newFact == null) {
            throw new IllegalArgumentException(FACT_RULE_MESSAGE);
        }
        BigDecimal base = oldNorma == null ? BigDecimal.ZERO : oldNorma;
        String rule = normalizeRule(script);
        if (FACT_BECOMES_NEW.equals(rule)) {
            return newFact;
        }
        if (NORM_CAPPED_BY_OLD.equals(rule)) {
            return newFact.compareTo(base) < 0 ? newFact : base;
        }
        if (NORM_CAPPED_BY_HALF.equals(rule)) {
            return newFact.compareTo(HALF_HOUR) < 0 ? newFact : HALF_HOUR;
        }
        throw new IllegalArgumentException(FACT_RULE_MESSAGE);
    }

    /** Пустая норма — 0. У константы (тип 78) база — норма на единицу, если она есть. */
    public static BigDecimal correlationBase(Integer type, BigDecimal unitHours, BigDecimal volumeHours) {
        BigDecimal base = volumeHours == null ? BigDecimal.ZERO : volumeHours;
        if (type != null && type == 78 && unitHours != null) {
            return unitHours;
        }
        return base;
    }

    private static String normalizeRule(String script) {
        return script.replaceAll("\\s+", "").toLowerCase(Locale.ROOT).replace(',', '.');
    }

    public static boolean sameMinutes(BigDecimal current, BigDecimal next) {
        if (current == null || next == null) {
            return current == null && next == null;
        }
        return current.compareTo(next) == 0;
    }

    /** Закрытая часть и заблокированная работа выполнения не правятся. ptype 1 или 2. */
    public static String paramRefusal(boolean closed, boolean locked, Integer ptype) {
        if (closed) {
            return CLOSED_MESSAGE;
        }
        if (locked) {
            return LOCKED_MESSAGE;
        }
        if (ptype == null || (ptype != 1 && ptype != 2)) {
            return NOT_EDITABLE_TYPE;
        }
        return null;
    }

    @SuppressWarnings("deprecation") // константа BigDecimal, как в NaryadSkvParams.normalizeVal
    public static BigDecimal normalizeZnach(BigDecimal value) {
        if (value == null) {
            return null;
        }
        BigDecimal scaled = value.setScale(ZNACH_SCALE, BigDecimal.ROUND_HALF_UP);
        if (scaled.abs().compareTo(ZNACH_LIMIT) >= 0) {
            throw new IllegalArgumentException(ZNACH_OUT_OF_RANGE);
        }
        return scaled;
    }

    public static boolean sameZnach(BigDecimal current, BigDecimal next) {
        if (current == null || next == null) {
            return current == null && next == null;
        }
        return current.compareTo(next) == 0;
    }

    /** null — пустой выбор, его можно сохранить. Иначе код должен быть в списке. */
    public static boolean listed(BigDecimal value, Collection<BigDecimal> allowed) {
        if (value == null) {
            return true;
        }
        if (allowed == null) {
            return false;
        }
        for (BigDecimal item : allowed) {
            if (item != null && item.compareTo(value) == 0) {
                return true;
            }
        }
        return false;
    }

    /** Пустая строка настройки — SQL NULL. Ноль остаётся нулём. */
    public static BigDecimal settingDecimal(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        return new BigDecimal(raw.trim());
    }

    public static boolean rebuilt(String raw) {
        BigDecimal value = settingDecimal(raw);
        return value != null && value.compareTo(BigDecimal.ONE) == 0;
    }

    /** presentFlag "1" — текст задан, в том числе пустой. Иначе NULL, ячейку не затираем. */
    public static String settingText(String raw, String presentFlag) {
        if (!"1".equals(presentFlag)) {
            return null;
        }
        return raw == null ? "" : raw;
    }
}
