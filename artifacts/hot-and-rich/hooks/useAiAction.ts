import { useCallback, useRef, useState } from "react";
import { showToastExternal } from "../context/ToastContext";

type Phase = "idle" | "loading" | "success" | "error";

export type UseAiAction<TArgs, TResult> = {
  phase: Phase;
  loading: boolean;
  error: string | null;
  data: TResult | null;
  run: (args: TArgs) => Promise<TResult | null>;
  reset: () => void;
};

export type UseAiActionOptions = {
  /** Suppress the automatic toast on error. Defaults to false. */
  silent?: boolean;
  /** Optional success toast copy. */
  successToast?: string;
};

function toMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    if (/network|fetch|failed to fetch/i.test(err.message)) {
      return "We can't reach the strategist right now. Try again in a moment.";
    }
    if (/HTTP 4\d\d/.test(err.message)) return "That request was missing something. Try again.";
    if (/HTTP 5\d\d|AI unavailable/i.test(err.message))
      return "The strategist is quiet right now. Try again in a minute.";
    return err.message;
  }
  return "Something went wrong.";
}

/**
 * Tiny shared hook for AI calls. Tracks loading/error/data with stable
 * identity, swallows late results from cancelled runs, and maps raw fetch
 * errors into editorial copy callers can show as a toast or inline note.
 */
export function useAiAction<TArgs, TResult>(
  fn: (args: TArgs) => Promise<TResult>,
  options: UseAiActionOptions = {},
): UseAiAction<TArgs, TResult> {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TResult | null>(null);
  const callId = useRef(0);
  const { silent = false, successToast } = options;

  const run = useCallback(
    async (args: TArgs): Promise<TResult | null> => {
      const id = ++callId.current;
      setPhase("loading");
      setError(null);
      try {
        const result = await fn(args);
        if (id !== callId.current) return null;
        setData(result);
        setPhase("success");
        if (successToast) showToastExternal(successToast, "success");
        return result;
      } catch (err) {
        if (id !== callId.current) return null;
        const msg = toMessage(err);
        setError(msg);
        setPhase("error");
        if (!silent) showToastExternal(msg, "error");
        return null;
      }
    },
    [fn, silent, successToast],
  );

  const reset = useCallback(() => {
    callId.current++;
    setPhase("idle");
    setError(null);
    setData(null);
  }, []);

  return { phase, loading: phase === "loading", error, data, run, reset };
}
