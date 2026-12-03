package burnar.admin.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Карточка пользователя для правой формы админ-панели (GET /api/admin/users/{peopleId}).
 * Пароль не отдаём — на форме всегда пусто; смена только plaintext в POST/PUT.
 */
public class AdminUserDetailDto {

    private Integer id;
    private Integer usersId;
    private String fio;
    private String fioreports;
    private String fiorodpad;
    private String oraName;
    private Integer active;
    private Boolean firstLogin;
    private String dtEnter;
    private String dtOut;
    private String note;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getUsersId() {
        return usersId;
    }

    public void setUsersId(Integer usersId) {
        this.usersId = usersId;
    }

    public String getFio() {
        return fio;
    }

    public void setFio(String fio) {
        this.fio = fio;
    }

    public String getFioreports() {
        return fioreports;
    }

    public void setFioreports(String fioreports) {
        this.fioreports = fioreports;
    }

    public String getFiorodpad() {
        return fiorodpad;
    }

    public void setFiorodpad(String fiorodpad) {
        this.fiorodpad = fiorodpad;
    }

    public String getOraName() {
        return oraName;
    }

    public void setOraName(String oraName) {
        this.oraName = oraName;
    }

    public Integer getActive() {
        return active;
    }

    public void setActive(Integer active) {
        this.active = active;
    }

    @JsonProperty("isFirstLogin")
    public Boolean getFirstLogin() {
        return firstLogin;
    }

    @JsonProperty("isFirstLogin")
    public void setFirstLogin(Boolean firstLogin) {
        this.firstLogin = firstLogin;
    }

    public String getDtEnter() {
        return dtEnter;
    }

    public void setDtEnter(String dtEnter) {
        this.dtEnter = dtEnter;
    }

    public String getDtOut() {
        return dtOut;
    }

    public void setDtOut(String dtOut) {
        this.dtOut = dtOut;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
