import { useCallback, useEffect, useRef, useState } from 'react';

export interface SubmitOutcome {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
}

export interface AsyncSubmitState {
  submitting: boolean;
  status: 'idle' | 'success' | 'error';
  message: string | null;
  fieldErrors: Record<string, string>;
  submit: () => Promise<boolean>;
  resetStatus: () => void;
}

/**
 * Serializes form submissions so double-clicks cannot dispatch duplicate POSTs
 * and unmounted/superseded requests never overwrite newer UI state.
 */
export function useAsyncSubmit(
  handler: (signal: AbortSignal) => Promise<SubmitOutcome>
): AsyncSubmitState {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const inFlightRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const resetStatus = useCallback(() => {
    setStatus('idle');
    setMessage(null);
    setFieldErrors({});
  }, []);

  const submit = useCallback(async () => {
    if (inFlightRef.current) {
      return false;
    }

    inFlightRef.current = true;
    const controller = new AbortController();
    controllerRef.current = controller;
    setSubmitting(true);
    setStatus('idle');
    setMessage(null);
    setFieldErrors({});

    try {
      const result = await handler(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) {
        return false;
      }

      if (result.ok) {
        setStatus('success');
        setMessage(result.message ?? 'Submitted.');
        return true;
      }

      setStatus('error');
      setFieldErrors(result.fieldErrors ?? {});
      setMessage(result.message ?? 'Could not submit the form.');
      return false;
    } catch (err) {
      if (!mountedRef.current || controller.signal.aborted) {
        return false;
      }
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Request failed.');
      return false;
    } finally {
      inFlightRef.current = false;
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  }, [handler]);

  return { submitting, status, message, fieldErrors, submit, resetStatus };
}
