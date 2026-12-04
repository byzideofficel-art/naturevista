import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

export const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_ANON_KEY.startsWith("YOUR_") && SUPABASE_ANON_KEY.length > 20;

export const supabase = configured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export function showMessage(target, message, isError = false) {
  if (!target) return;
  target.textContent = message;
  target.className = isError ? "notice error" : "notice";
  target.hidden = false;
}
