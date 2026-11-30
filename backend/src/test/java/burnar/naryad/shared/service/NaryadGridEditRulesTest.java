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

    @Test
    void factScriptKeepsTheEnteredFactAndABlankFactScriptDoesNotInventOne() {
        assertEquals(new BigDecimal("1.25"), NaryadOperCalc.correlatedFact("result:=newfact", new BigDecimal("1.25")));
        assertEquals(new BigDecimal("1.25"), NaryadOperCalc.correlatedFact("result := newfact", new BigDecimal("1.25")));
        assertNull(NaryadOperCalc.correlatedFact(null, null));
        assertEquals(
                NaryadOperCalc.FACT_RULE_MESSAGE,
                assertThrows(IllegalArgumentException.class,
                        () -> NaryadOperCalc.correlatedFact("result:=oldfact", new BigDecimal("1"))).getMessage());
        assertEquals(
                NaryadOperCalc.FACT_RULE_MESSAGE,
                assertThrows(IllegalArgumentException.class,
                        () -> NaryadOperCalc.correlatedFact("result:=newfact", null)).getMessage());
    }

    @Test
    void normaScriptCopiesTheFactOrCapsIt() {
        BigDecimal fact = new BigDecimal("1.2");
        BigDecimal norm = new BigDecimal("0.8");
        assertEquals(fact, NaryadOperCalc.correlatedNorm("result:=newfact", norm, fact));
        assertEquals(norm, NaryadOperCalc.correlatedNorm(
                "if newfact<oldnorma then result:=newfact else result:=oldnorma", norm, fact));
        assertEquals(new BigDecimal("0.4"), NaryadOperCalc.correlatedNorm(
                "ifnewfact<oldnormathenresult:=newfactelseresult:=oldnorma", fact, new BigDecimal("0.4")));
        assertEquals(new BigDecimal("0.5"), NaryadOperCalc.correlatedNorm(
                "if newfact<0.5 then result:=newfact else result:=0.5", norm, fact));
        assertEquals(new BigDecimal("0.4"), NaryadOperCalc.correlatedNorm(
                "if newfact<0.5 then result:=newfact else result:=0.5", norm, new BigDecimal("0.4")));
        assertNull(NaryadOperCalc.correlatedNorm(null, norm, fact));
        assertNull(NaryadOperCalc.correlatedNorm("  ", norm, fact));
        assertEquals(BigDecimal.ZERO, NaryadOperCalc.correlatedNorm(
                "if newfact<oldnorma then result:=newfact else result:=oldnorma", null, fact));
        assertEquals(
                NaryadOperCalc.FACT_RULE_MESSAGE,
                assertThrows(IllegalArgumentException.class,
                        () -> NaryadOperCalc.correlatedNorm("result:=oldfact", norm, fact)).getMessage());
    }

    @Test
    void constantWorkTakesTheUnitNormAsTheCorrelationBase() {
        assertEquals(new BigDecimal("3"), NaryadOperCalc.correlationBase(78, new BigDecimal("3"), new BigDecimal("9")));
        assertEquals(new BigDecimal("9"), NaryadOperCalc.correlationBase(79, new BigDecimal("3"), new BigDecimal("9")));
        assertEquals(BigDecimal.ZERO, NaryadOperCalc.correlationBase(82, null, null));
        assertEquals(new BigDecimal("9"), NaryadOperCalc.correlationBase(78, null, new BigDecimal("9")));
    }
}
