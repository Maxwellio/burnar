package burnar.naryad.oper.params.dto;

import java.math.BigDecimal;

/** Факт строки выполнения в часах. null очищает ячейку. */
public class NaryadFactHoursDto {

    private final long id;
    private final BigDecimal fact;

    public NaryadFactHoursDto(long id, BigDecimal fact) {
        this.id = id;
        this.fact = fact;
    }

    public long getId() {
        return id;
    }

    public BigDecimal getFact() {
        return fact;
    }
}
