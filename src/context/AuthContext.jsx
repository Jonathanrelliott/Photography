import { createContext, useContext, useEffect, useState } from "react";
import { getMe } from "../lib/api.js";
import { getDisplayName } from "../lib/displayName.js";
import { supabase } from "../lib/supabase.js";
const AuthContext = createContext({});
export function AuthProvider(e) {
  let { children: n } = e,
    [r, i] = useState(null),
    [a, o] = useState(true),
    [s, c] = useState(null),
    l = () => {
      supabase.auth.getSession().then((e) => {
        let { data: t } = e,
          { session: n } = t;
        i(n?.user ?? null);
        o(false);
      });
      let { data: e } = supabase.auth.onAuthStateChange((e, t) => {
          i(t?.user ?? null);
          o(false);
        }),
        { subscription: t } = e;
      return () => t.unsubscribe();
    },
    u = [];
  useEffect(l, u);
  let d = async () => {
    if (!r) return (c(null), null);
    try {
      let { profile: e } = await getMe();
      return (c(e), e);
    } catch {
      return (c(null), null);
    }
  };
  let f = d,
    p = () => {
      let e = false;
      return r
        ? ((async () => {
            try {
              let { profile: t } = await getMe();
              e || c(t);
            } catch {
              e || c(null);
            }
          })(),
          () => {
            e = true;
          })
        : (queueMicrotask(() => {
            e || c(null);
          }),
          () => {
            e = true;
          });
    },
    m = [r];
  useEffect(p, m);
  let h = signIn,
    g = signUp,
    _ = signInWithProvider,
    v = signOut,
    y = r ? getDisplayName(s, r) : "";
  let b = {
    user: r,
    loading: a,
    profile: s,
    refreshProfile: f,
    displayName: y,
    signIn: h,
    signUp: g,
    signInWithProvider: _,
    signOut: v,
    supabase: supabase,
  };
  let x = b,
    S = !a && n;
  return <AuthContext.Provider value={x}>{S}</AuthContext.Provider>;
}
function signOut() {
  return supabase.auth.signOut();
}
function signInWithProvider(e, t) {
  let { redirectTo: n } = t === undefined ? {} : t;
  return supabase.auth.signInWithOAuth({
    provider: e,
    options: {
      redirectTo: n || `${window.location.origin}/login`,
    },
  });
}
function signUp(e, t, n) {
  let r = n === undefined ? {} : n;
  return supabase.auth.signUp({
    email: e,
    password: t,
    options: {
      data: r,
    },
  });
}
function signIn(e, t) {
  return supabase.auth.signInWithPassword({
    email: e,
    password: t,
  });
}
export const useAuth = () => useContext(AuthContext);
