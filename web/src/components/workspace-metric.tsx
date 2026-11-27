import Link from 'next/link';
import { NumberTicker } from './ui/number-ticker';

export function WorkspaceMetric({ label, value, note, href, icon }: {
  label: string; value: number; note: string; href?: string; icon?: React.ReactNode;
}) {
  const content = <>
    <div className="summary-label">{label}{icon}</div>
    <strong className="metric"><NumberTicker value={value} /></strong>
    <small>{note}</small>
  </>;
  return href
    ? <Link className="panel summary-panel span3" href={href}>{content}</Link>
    : <div className="panel summary-panel span3">{content}</div>;
}
