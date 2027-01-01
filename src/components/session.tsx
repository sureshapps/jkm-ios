import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { currentMember, type Member } from '../services/account';

type Ctx = { member: Member | null; setMember: (m: Member | null) => void; qr: boolean; setQr: (v: boolean) => void };
const Session = createContext<Ctx | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState(currentMember);
  const [qr, setQr] = useState(false);
  const value = useMemo(() => ({ member, setMember, qr, setQr }), [member, qr]);
  return <Session value={value}>{children}</Session>;
}
export function useSession() {
  const c = use(Session);
  if (!c) throw new Error('SessionProvider is missing');
  return c;
}
