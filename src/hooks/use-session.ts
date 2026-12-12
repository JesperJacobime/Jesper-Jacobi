import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/** Current signed-in visitor (null when signed out, undefined while checking). */
export function useSessionUser() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    void supabase.auth.getSession().then(({ data: d }) => setUser(d.session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}
