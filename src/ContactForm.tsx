import { useState, type FormEvent } from 'react';
import { useAsyncSubmit, type SubmitOutcome } from './useAsyncSubmit.js';

export interface ContactPayload {
  name: string;
  email: string;
  details: string;
}

export interface ContactFormProps {
  onSubmitPayload: (payload: ContactPayload, signal: AbortSignal) => Promise<SubmitOutcome>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ onSubmitPayload }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const asyncSubmit = useAsyncSubmit(async (signal) => {
    const result = await onSubmitPayload(
      { name: name.trim(), email: email.trim(), details: details.trim() },
      signal
    );
    if (result.ok) {
      setName('');
      setEmail('');
      setDetails('');
    }
    return result;
  });

  const mergedErrors = { ...clientErrors, ...asyncSubmit.fieldErrors };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Enter your name.';
    }
    if (!EMAIL_RE.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (details.trim().length < 10) {
      nextErrors.details = 'Describe what needs fixing (at least 10 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setClientErrors(nextErrors);
      return;
    }

    setClientErrors({});
    await asyncSubmit.submit();
  };

  return (
    <form className="rcfk-form" onSubmit={handleSubmit} noValidate>
      <div className="rcfk-field">
        <label htmlFor="rcfk-name">Name</label>
        <input
          id="rcfk-name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(mergedErrors.name)}
        />
        {mergedErrors.name && <span role="alert">{mergedErrors.name}</span>}
      </div>

      <div className="rcfk-field">
        <label htmlFor="rcfk-email">Email</label>
        <input
          id="rcfk-email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(mergedErrors.email)}
        />
        {mergedErrors.email && <span role="alert">{mergedErrors.email}</span>}
      </div>

      <div className="rcfk-field">
        <label htmlFor="rcfk-details">Details</label>
        <textarea
          id="rcfk-details"
          name="details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          aria-invalid={Boolean(mergedErrors.details)}
        />
        {mergedErrors.details && <span role="alert">{mergedErrors.details}</span>}
      </div>

      <button type="submit" disabled={asyncSubmit.submitting}>
        {asyncSubmit.submitting ? 'Sending...' : 'Send message'}
      </button>

      <div aria-live="polite" className="rcfk-status">
        {asyncSubmit.message && <p data-status={asyncSubmit.status}>{asyncSubmit.message}</p>}
      </div>
    </form>
  );
}
