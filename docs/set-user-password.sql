-- Накатить на живую БД до проверки смены пароля в приложении.
-- Ссылку сброса эта версия не гасит. Актуальная процедура — в docs/password-reset.sql.
-- Веб передаёт уже посчитанный bcrypt и сам сверяет старый пароль.
-- Процедура пишет хеш как есть и снимает is_first_login.
-- Delphi-процедура burnar.change_password(varchar, varchar, varchar) с get_hash не меняется.

CREATE OR REPLACE PROCEDURE burnar.set_user_password(
  IN p_users_id integer,
  IN p_password_hash varchar
)
LANGUAGE plpgsql
AS $$
DECLARE
  updated_count integer;
BEGIN
  IF p_users_id IS NULL OR p_password_hash IS NULL OR btrim(p_password_hash) = '' THEN
    RAISE EXCEPTION '-20003, Не задан пользователь или хеш пароля';
  END IF;

  UPDATE burnar.users
     SET password = p_password_hash,
         is_first_login = false
   WHERE users_id = p_users_id;

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count = 0 THEN
    RAISE EXCEPTION '-20003, Пользователь не найден';
  END IF;
END
$$;

ALTER PROCEDURE burnar.set_user_password(integer, varchar)
  OWNER TO postgres;

GRANT EXECUTE ON PROCEDURE burnar.set_user_password(integer, varchar) TO burnar_role;
