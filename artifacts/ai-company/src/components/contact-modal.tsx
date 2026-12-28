import {
  getSubmitContactUrl,
  type ContactInquiry,
  type ContactFailureResponse,
} from '@workspace/api-client-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle, ChevronRight, User, Building2, Mail, Briefcase, MessageSquare } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { mailtoHref } from '@/lib/contact';

type FormData = Required<ContactInquiry>;
const EMPTY: FormData = { name: '', company: '', email: '', role: '', message: '', website: '' };

interface FieldProps {
  label: string;
  icon: React.ElementType;
  id: keyof FormData;
  type?: string;
  placeholder: string;
  multiline?: boolean;
  value: string;
  onChange: (id: keyof FormData, val: string) => void;
  error?: string;
}

function Field({
  label,
  icon: Icon,
  id,
  type = 'text',
  placeholder,
  multiline,
  value,
  onChange,
  error,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="font-mono text-[10px] uppercase tracking-widest text-primary flex items-center gap-1.5"
      >
        <Icon className="w-3 h-3" />
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={4}
          maxLength={5000}
          aria-invalid={!!error}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(id, e.target.value)}
          className={`w-full bg-card border ${error ? 'border-destructive' : 'border-border focus:border-primary'} px-3 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-colors resize-none`}
        />
      ) : (
        <input
          id={id}
          type={type}
          maxLength={id === 'email' ? 320 : 200}
          aria-invalid={!!error}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(id, e.target.value)}
          className={`w-full bg-card border ${error ? 'border-destructive' : 'border-border focus:border-primary'} px-3 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-colors`}
        />
      )}
      {error && <p className="font-mono text-[10px] text-destructive">{error}</p>}
    </div>
  );
}

interface ContactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: string;
}

function buildMailto(form: FormData): string {
  const body = [
    `Name: ${form.name.trim()}`,
    `Company: ${form.company.trim()}`,
    `Email: ${form.email.trim()}`,
    `Role: ${form.role.trim() || '—'}`,
    '',
    'What we are looking to solve:',
    form.message.trim(),
  ].join('\n');
  return mailtoHref(`Architecture Review — ${form.company.trim()}`, body);
}

export default function ContactModal({ open, onOpenChange, location }: ContactModalProps) {
  const [form, setForm] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const update = (id: keyof FormData, val: string) => {
    setForm((f) => ({ ...f, [id]: val }));
    if (errors[id]) setErrors((e) => ({ ...e, [id]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.message.trim()) e.message = 'Tell us what you are looking to solve';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || submitted) return;
    setFailure('');
    if (!validate()) {
      trackEvent('contact_form_validation_failed', { location });
      return;
    }
    setSending(true);
    try {
      const response = await fetch(getSubmitContactUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (response.status !== 200 || result?.ok !== true) {
        const problem: ContactFailureResponse = result ?? {};
        if (response.status === 400 && problem.fields) {
          setErrors(problem.fields);
          trackEvent('contact_form_validation_failed', { location });
        }
        setFailure(
          typeof problem.error === 'string' ? problem.error : 'We couldn’t confirm delivery. Please try again.',
        );
        return;
      }
      setSubmitted(true);
      trackEvent('contact_form_submitted', { location, role_provided: Boolean(form.role.trim()) });
    } catch {
      setFailure('We couldn’t confirm delivery. Check your connection and try again, or email us directly.');
    } finally {
      setSending(false);
    }
  };

  const handleClose = (val: boolean) => {
    if (!sending) onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[520px] border-border bg-background p-0 max-h-[92dvh] overflow-y-auto">
        {/* Top accent bar */}
        <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-primary to-transparent" />

        <div className="p-6 sm:p-8">
          <DialogHeader className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(0,119,255,0.8)]" />
              <span className="font-mono text-[10px] text-primary uppercase tracking-widest">
                Architecture Review
              </span>
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight">Start a Conversation</DialogTitle>
            <DialogDescription className="font-mono text-sm text-muted-foreground leading-relaxed mt-1">
              {submitted
                ? 'Architecture review request'
                : 'Tell us about the workflow or decision you want to automate.'}
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center text-center py-8 gap-5"
              >
                <div className="w-16 h-16 flex items-center justify-center border border-primary/30 bg-primary/10 shadow-[0_0_32px_rgba(0,119,255,0.2)]">
                  <CheckCircle className="w-8 h-8 text-primary" />
                </div>
                <div role="status">
                  <h3 className="text-xl font-bold mb-2">Thanks, your message has been sent.</h3>
                  <p className="text-sm text-muted-foreground break-words">
                    We’ll reply to {form.email.trim()} within one business day.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="font-mono text-xs"
                  onClick={() => handleClose(false)}
                >
                  Close
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                noValidate
                aria-busy={sending}
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
              >
                <fieldset disabled={sending} className="grid gap-4 min-w-0">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    aria-hidden="true"
                    autoComplete="off"
                    className="sr-only"
                    value={form.website}
                    onChange={(e) => update('website', e.target.value)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Full Name"
                      icon={User}
                      id="name"
                      placeholder="Jane Smith"
                      value={form.name}
                      onChange={update}
                      error={errors.name}
                    />
                    <Field
                      label="Company (optional)"
                      icon={Building2}
                      id="company"
                      placeholder="Acme Corp"
                      value={form.company}
                      onChange={update}
                      error={errors.company}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Work Email"
                      icon={Mail}
                      id="email"
                      placeholder="jane@acme.com"
                      type="email"
                      value={form.email}
                      onChange={update}
                      error={errors.email}
                    />
                    <Field
                      label="Role (optional)"
                      icon={Briefcase}
                      id="role"
                      placeholder="Head of Engineering"
                      value={form.role}
                      onChange={update}
                      error={errors.role}
                    />
                  </div>
                  <Field
                    label="What are you looking to solve?"
                    icon={MessageSquare}
                    id="message"
                    placeholder="Describe your AI challenge, current stack, and what outcomes matter most..."
                    multiline
                    value={form.message}
                    onChange={update}
                    error={errors.message}
                  />
                </fieldset>
                {failure && (
                  <p role="alert" className="text-sm text-red-300">
                    {failure}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <a className="text-sm text-sky-300 underline underline-offset-4" href={buildMailto(form)}>
                    Email us directly
                  </a>
                  <Button type="submit" disabled={sending} className="gap-2 font-mono text-xs">
                    {sending ? 'Sending…' : failure ? 'Try again' : 'Send message'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
