"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";

type Options<TResult> = {
  /** Toast shown on success. */
  success?: string | ((result: TResult) => string);
  onSuccess?: (result: TResult) => void;
};

/**
 * Runs an async action (usually an API call) with a pending flag and
 * success/error toasts, so components don't repeat try/catch/message.
 *
 * @example
 * const { run, pending } = useAction((id: string) => api.delete(`/api/ads/${id}`), { success: "Ad deleted" });
 * <Button loading={pending} onClick={() => run(ad._id)} />
 */
export function useAction<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
  options: Options<TResult> = {},
) {
  const { message } = App.useApp();
  const [pending, setPending] = useState(false);
  // Keep the latest callbacks without forcing callers to memoize them.
  const latest = useRef({ action, options });
  useEffect(() => {
    latest.current = { action, options };
  });

  const run = useCallback(
    async (...args: TArgs): Promise<TResult | undefined> => {
      const { action, options } = latest.current;
      setPending(true);
      try {
        const result = await action(...args);
        const text = typeof options.success === "function" ? options.success(result) : options.success;
        if (text) message.success(text);
        options.onSuccess?.(result);
        return result;
      } catch (err) {
        message.error((err as Error).message);
        return undefined;
      } finally {
        setPending(false);
      }
    },
    [message],
  );

  return { run, pending };
}
