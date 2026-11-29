package burnar.naryad.shared.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class NaryadGridEditRulesTest {

    @Test
    void hoursBecomeMinutesAndABlankValueStaysEmpty() {
        assertNull(NaryadOperCalc.hoursToMinutes(null));
        assertEquals(new BigDecimal("90.000"), NaryadOperCalc.hoursToMinutes(new BigDecimal("1.5")));
        assertEquals(new BigDecimal("1.50"), NaryadOperCalc.minutesToHours(new BigDecimal("90")));
        assertEquals(new BigDecimal("1.23"), NaryadOperCalc.minutesToHours(new BigDecimal("74.040")));
        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> NaryadOperCalc.hoursToMinutes(new BigDecimal("20000")));
        assertEquals(NaryadOperCalc.ZNACH_OUT_OF_RANGE, error.getMessage());
    }

    @Test
    void factIsRefusedForAClosedPartALockABlockAndType81() {
        assertNull(NaryadOperCalc.factRefusal(false, false, 78));
        assertNull(NaryadOperCalc.factRefusal(false, false, 79));
        assertNull(NaryadOperCalc.factRefusal(false, false, 80));
        assertNull(NaryadOperCalc.factRefusal(false, false, 82));
        assertEquals(NaryadOperCalc.CLOSED_MESSAGE, NaryadOperCalc.factRefusal(true, false, 79));
        assertEquals(NaryadOperCalc.LOCKED_MESSAGE, NaryadOperCalc.factRefusal(false, true, 79));
        assertEquals(NaryadOperCalc.FACT_TYPE_MESSAGE, NaryadOperCalc.factRefusal(false, false, null));
        assertEquals(NaryadOperCalc.FACT_TYPE_MESSAGE, NaryadOperCalc.factRefusal(false, false, 81));
    }

    @Test
    void experimentalNormIsOnlyForAnOpenType82() {
        assertNull(NaryadOperCalc.experimentalNormRefusal(false, 82));
        assertEquals(NaryadOperCalc.CLOSED_MESSAGE, NaryadOperCalc.experimentalNormRefusal(true, 82));
        assertEquals(NaryadOperCalc.NORM_TYPE_MESSAGE, NaryadOperCalc.experimentalNormRefusal(false, 79));
        assertEquals(NaryadOperCalc.NORM_TYPE_MESSAGE, NaryadOperCalc.experimentalNormRefusal(false, null));
        assertEquals(NaryadOperCalc.NORM_TYPE_MESSAGE, NaryadOperCalc.experimentalNormRefusal(false, 81));
    }
}
