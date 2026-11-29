package burnar.naryad.oper.params.dto;

import java.math.BigDecimal;

/** Норма на объём экспериментальной работы, в часах. null очищает ячейку. */
public class NaryadNormHoursDto {

    private final long id;
    private final BigDecimal n2;

    public NaryadNormHoursDto(long id, BigDecimal n2) {
        this.id = id;
        this.n2 = n2;
    }

    public long getId() {
        return id;
    }

    public BigDecimal getN2() {
        return n2;
    }
}
