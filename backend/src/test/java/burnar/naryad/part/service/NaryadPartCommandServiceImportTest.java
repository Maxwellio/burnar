package burnar.naryad.part.service;

import burnar.naryad.list.dto.NaryadHeaderDto;
import burnar.naryad.list.service.NaryadListService;
import burnar.naryad.oper.tree.service.NaryadOperTreeService;
import burnar.naryad.shared.service.NaryadAutocommit;
import burnar.naryad.shared.service.NaryadPartAccess;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.core.namedparam.SqlParameterSource;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Импорт работ задания в выполнение не зависит от того, пустое оно или уже с работами.
 */
@ExtendWith(MockitoExtension.class)
class NaryadPartCommandServiceImportTest {

    @Mock
    private NamedParameterJdbcTemplate jdbc;

    @Mock
    private NaryadListService naryadListService;

    @Mock
    private NaryadOperTreeService naryadOperTreeService;

    @Mock
    private NaryadPartAccess partAccess;

    @Mock
    private NaryadAutocommit autocommit;

    private NaryadPartCommandService service;

    @BeforeEach
    void setUp() {
        service = new NaryadPartCommandService(
                jdbc, naryadListService, naryadOperTreeService, partAccess, autocommit);
        lenient().when(jdbc.queryForObject(anyString(), any(SqlParameterSource.class), eq(Long.class)))
                .thenReturn(4L);
    }

    @Test
    void importRunsWhenVipolnenieAlreadyHasWorksIncludingLocked() {
        when(naryadListService.findHeader(7)).thenReturn(openVipolnenie());

        service.importZadanieWorks(7);

        verify(autocommit).runMapped(any());
    }

    @Test
    void importRefusesClosedVipolnenie() {
        NaryadHeaderDto header = openVipolnenie();
        header.setVipolnenieClosed(true);
        when(naryadListService.findHeader(7)).thenReturn(header);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class, () -> service.importZadanieWorks(7));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(autocommit, never()).runMapped(any());
    }

    @Test
    void importRefusesMissingVipolnenie() {
        NaryadHeaderDto header = new NaryadHeaderDto();
        header.setHasVipolnenie(false);
        when(naryadListService.findHeader(7)).thenReturn(header);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class, () -> service.importZadanieWorks(7));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        verify(autocommit, never()).runMapped(any());
    }

    private static NaryadHeaderDto openVipolnenie() {
        NaryadHeaderDto header = new NaryadHeaderDto();
        header.setHasVipolnenie(true);
        header.setVipolnenieClosed(false);
        return header;
    }
}
