'use client';
import { useFormStatus } from 'react-dom';

export default function SubmitButton({ children, className = 'btn', ...p }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending} aria-busy={pending} {...p}>
      {pending && <span className="spin" aria-hidden="true" />}
      <span>{pending ? 'Memproses…' : children}</span>
    </button>
  );
}
