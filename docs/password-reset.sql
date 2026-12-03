-- Накатить на живую БД до проверки сброса пароля по ссылке.
-- В burnar.users хранится только SHA-256 токена и срок. Сама ссылка наружу не пишется.
-- Новая ссылка заменяет предыдущую. Срок — 24 часа. После установки пароля токен гасится.
-- Обычная смена пароля тоже гасит ссылку: процедура set_user_password ниже заменяет прежнюю.

ALTER TABLE burnar.users
  ADD COLUMN IF NOT EXISTS password_reset_token_hash varchar(64);

ALTER TABLE burnar.users
  ADD COLUMN IF NOT EXISTS password_reset_expires timestamp with time zone;

CREATE UNIQUE INDEX IF NOT EXISTS users_password_reset_token_hash_uidx
  ON burnar.users (password_reset_token_hash)
  WHERE password_reset_token_hash IS NOT NULL;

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
         is_first_login = false,
         password_reset_token_hash = NULL,
         password_reset_expires = NULL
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

CREATE OR REPLACE PROCEDURE burnar.set_first_login(
  IN p_users_id integer,
  IN p_first_login boolean
)
LANGUAGE plpgsql
AS $$
DECLARE
  updated_count integer;
BEGIN
  IF p_users_id IS NULL THEN
    RAISE EXCEPTION '-20015, Не задан пользователь';
  END IF;

  UPDATE burnar.users
     SET is_first_login = COALESCE(p_first_login, false)
   WHERE users_id = p_users_id;

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count = 0 THEN
    RAISE EXCEPTION '-20015, Пользователь не найден';
  END IF;
END
$$;

ALTER PROCEDURE burnar.set_first_login(integer, boolean)
  OWNER TO postgres;

GRANT EXECUTE ON PROCEDURE burnar.set_first_login(integer, boolean) TO burnar_role;

CREATE OR REPLACE PROCEDURE burnar.issue_password_reset(
  IN p_users_id integer,
  IN p_token_hash varchar
)
LANGUAGE plpgsql
AS $$
DECLARE
  updated_count integer;
BEGIN
  IF p_users_id IS NULL OR p_token_hash IS NULL OR btrim(p_token_hash) = '' THEN
    RAISE EXCEPTION '-20014, Не задан пользователь или токен';
  END IF;

  UPDATE burnar.users
     SET password_reset_token_hash = p_token_hash,
         password_reset_expires = now() + interval '24 hours'
   WHERE users_id = p_users_id;

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count = 0 THEN
    RAISE EXCEPTION '-20014, Пользователь не найден';
  END IF;
END
$$;

ALTER PROCEDURE burnar.issue_password_reset(integer, varchar)
  OWNER TO postgres;

GRANT EXECUTE ON PROCEDURE burnar.issue_password_reset(integer, varchar) TO burnar_role;

CREATE OR REPLACE FUNCTION burnar.consume_password_reset(
  p_token_hash varchar,
  p_password_hash varchar
) RETURNS varchar
LANGUAGE plpgsql
AS $$
DECLARE
  v_users_id integer;
  v_ora_name varchar;
  v_active integer;
  v_expires timestamp with time zone;
BEGIN
  IF p_token_hash IS NULL OR btrim(p_token_hash) = ''
     OR p_password_hash IS NULL OR btrim(p_password_hash) = '' THEN
    RAISE EXCEPTION '-20011, Ссылка недействительна или уже использована';
  END IF;

  SELECT users_id, ora_name, active, password_reset_expires
    INTO v_users_id, v_ora_name, v_active, v_expires
    FROM burnar.users
   WHERE password_reset_token_hash = p_token_hash
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION '-20011, Ссылка недействительна или уже использована';
  END IF;

  IF v_expires IS NULL OR v_expires <= now() THEN
    RAISE EXCEPTION '-20012, Срок ссылки истёк';
  END IF;

  IF v_active IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION '-20013, Учётная запись отключена';
  END IF;

  UPDATE burnar.users
     SET password = p_password_hash,
         is_first_login = false,
         password_reset_token_hash = NULL,
         password_reset_expires = NULL
   WHERE users_id = v_users_id;

  RETURN v_ora_name;
END
$$;

ALTER FUNCTION burnar.consume_password_reset(varchar, varchar)
  OWNER TO postgres;

GRANT EXECUTE ON FUNCTION burnar.consume_password_reset(varchar, varchar) TO burnar_role;
