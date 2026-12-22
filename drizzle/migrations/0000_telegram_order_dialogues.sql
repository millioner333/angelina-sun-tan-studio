CREATE TABLE public.telegram_order_sessions (chat_id bigint PRIMARY KEY, step text NOT NULL, captcha integer NOT NULL, name text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '', last_update bigint NOT NULL DEFAULT -1, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.telegram_order_updates (update_id bigint PRIMARY KEY, chat_id bigint NOT NULL, messages jsonb NOT NULL, next_message integer NOT NULL DEFAULT 0, lease_until timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.telegram_order_sessions, public.telegram_order_updates TO service_role;
ALTER TABLE public.telegram_order_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_order_updates ENABLE ROW LEVEL SECURITY;
CREATE INDEX telegram_order_sessions_updated_idx ON public.telegram_order_sessions(updated_at);
CREATE INDEX telegram_order_updates_created_idx ON public.telegram_order_updates(created_at);
CREATE FUNCTION public.commit_telegram_order(p_update bigint, p_chat bigint, p_expected bigint, p_session jsonb, p_messages jsonb) RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$
DECLARE current_version bigint;
BEGIN
PERFORM pg_advisory_xact_lock(p_chat);
IF EXISTS (SELECT 1 FROM telegram_order_updates WHERE update_id=p_update) THEN RETURN true; END IF;
SELECT last_update INTO current_version FROM telegram_order_sessions WHERE chat_id=p_chat;
IF coalesce(current_version,-1) <> p_expected THEN RETURN false; END IF;
IF p_update <= coalesce(current_version,-1) THEN RETURN true; END IF;
INSERT INTO telegram_order_sessions(chat_id,step,captcha,name,phone,last_update) VALUES(p_chat,p_session->>'step',(p_session->>'captcha')::integer,p_session->>'name',p_session->>'phone',p_update) ON CONFLICT(chat_id) DO UPDATE SET step=excluded.step,captcha=excluded.captcha,name=excluded.name,phone=excluded.phone,last_update=excluded.last_update,updated_at=now();
INSERT INTO telegram_order_updates(update_id,chat_id,messages) VALUES(p_update,p_chat,p_messages);
RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.commit_telegram_order(bigint,bigint,bigint,jsonb,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.commit_telegram_order(bigint,bigint,bigint,jsonb,jsonb) TO service_role;