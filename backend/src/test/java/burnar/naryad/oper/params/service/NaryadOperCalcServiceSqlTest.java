package burnar.naryad.oper.params.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class NaryadOperCalcServiceSqlTest {

    @Test
    void factIsWrittenToEveryNormRowAndDoesNotReadCorrelation() {
        String sql = NaryadOperCalcService.UPDATE_FACT_SQL;
        assertEquals(true, sql.contains("UPDATE burnar.vipolnenie_norm"));
        assertEquals(true, sql.contains("SET fact = :minutes"));
        assertEquals(true, sql.contains("vip_key = :nodeId"));
        assertEquals(false, sql.contains("prnum"));
        assertFalse(sql.toLowerCase().contains("factkorr"));
    }

    @Test
    void experimentalNormWritesOnlyTheVolumeRow() {
        String read = NaryadOperCalcService.READ_NORM_SQL;
        String write = NaryadOperCalcService.UPDATE_NORM_SQL;
        assertEquals(true, read.contains("burnar.zadanie_norm"));
        assertEquals(true, read.contains("prnum = 2"));
        assertEquals(true, write.contains("SET norma = :minutes"));
        assertEquals(true, write.contains("zad_key = :nodeId"));
        assertEquals(true, write.contains("prnum = 2"));
    }
}
