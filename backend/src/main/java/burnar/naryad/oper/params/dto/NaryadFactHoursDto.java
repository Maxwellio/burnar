package burnar.naryad.oper.params.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;

/** Факт строки выполнения в часах. null очищает ячейку. n2 есть только после корреляции. */
public class NaryadFactHoursDto {

    private final long id;
    private final BigDecimal fact;
    private final BigDecimal n2;

    public NaryadFactHoursDto(long id, BigDecimal fact) {
        this(id, fact, null);
    }

    public NaryadFactHoursDto(long id, BigDecimal fact, BigDecimal n2) {
        this.id = id;
        this.fact = fact;
        this.n2 = n2;
    }

    public long getId() {
        return id;
    }

    public BigDecimal getFact() {
        return fact;
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public BigDecimal getN2() {
        return n2;
    }
}
