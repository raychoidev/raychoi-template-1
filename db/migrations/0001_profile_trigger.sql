-- 가입(auth.users INSERT) 시 profiles 행을 자동 생성한다.
-- 이메일/OAuth/어떤 가입 경로든 이 트리거 하나로 커버되고, 앱 코드는 profiles가 항상 있다고 가정할 수 있다.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  base_handle text;
  candidate text;
  attempts int := 0;
BEGIN
  -- 이메일 앞부분에서 handle 후보를 만든다: 소문자·숫자·밑줄만, 최대 14자, 최소 3자.
  base_handle := left(regexp_replace(lower(split_part(coalesce(new.email, ''), '@', 1)), '[^a-z0-9_]', '', 'g'), 14);
  IF char_length(base_handle) < 3 THEN
    base_handle := 'user';
  END IF;

  candidate := base_handle;
  -- 충돌 시 랜덤 접미사(최대 20자)를 붙여 재시도한다.
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE handle = candidate) AND attempts < 10 LOOP
    candidate := base_handle || '_' || substr(md5(random()::text || clock_timestamp()::text), 1, 5);
    attempts := attempts + 1;
  END LOOP;

  INSERT INTO public.profiles (id, handle, display_name, avatar_url)
  VALUES (
    new.id,
    candidate,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN new;
END;
$$;
--> statement-breakpoint
-- SECURITY DEFINER 함수가 REST(RPC)로 호출되지 않도록 실행 권한을 회수한다.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
