"use client";

import { useCallback, useState } from "react";
import { baseApi } from "@/redux/api/baseApi";
import { useSignoutMutation } from "@/redux/features/auth/authApi";
import { logout } from "@/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

/** Don't let an unreachable backend block the user from signing out. */
const SIGNOUT_TIMEOUT_MS = 4000;

/**
 * Best-effort revoke of the token server-side, then an unconditional local
 * teardown and a hard navigation to /login so the middleware re-evaluates
 * against the now-empty cookies.
 */
export function useLogout() {
  const dispatch = useAppDispatch();
  const refreshToken = useAppSelector((state) => state.auth.refreshToken);
  const [signout] = useSignoutMutation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);

    try {
      await Promise.race([
        // revoke the refresh token too, so it cannot mint new sessions
        signout(refreshToken ? { refreshToken } : undefined).unwrap(),
        new Promise((resolve) => setTimeout(resolve, SIGNOUT_TIMEOUT_MS)),
      ]);
    } catch {
      // Server-side revoke failed — we still sign the user out locally.
    }

    dispatch(logout());
    dispatch(baseApi.util.resetApiState());

    // Hard navigation: guarantees the cleared cookies reach the middleware.
    window.location.replace("/login");
  }, [dispatch, refreshToken, signout]);

  return { handleLogout, isLoggingOut };
}
