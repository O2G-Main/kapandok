'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState, type ComponentProps } from 'react';
import { SidebarLink } from './sidebar';

type Item = Omit<ComponentProps<typeof SidebarLink>, 'active'>;
type Group = { label: string; items: Item[] };

const rowHeight = 36;
const indent = 40;
const trunk = 14;
const radius = 10;

function branch(y: number, fromTop = true) {
  return `M ${trunk} ${fromTop ? 0 : y - radius} V ${y - radius} Q ${trunk} ${y} ${trunk + radius} ${y} H ${indent - 4}`;
}

function BranchGroup({ group, active, initiallyOpen }: {
  group: Group;
  active: string;
  initiallyOpen: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(initiallyOpen);
  const current = group.items.findIndex(item => item.href === active);
  const mid = (index: number) => index * rowHeight + rowHeight / 2;

  return <section className="branch-group">
    <button type="button" className="branch-heading" aria-label={group.label}
      aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      <ChevronDown aria-hidden="true" />
      <span className="nav-label">{group.label}</span>
    </button>
    <div id={id} className="branch-fold" data-open={open} inert={!open}>
      <div className="branch-fold-inner">
        <svg className="branch-lines" aria-hidden="true" width={indent} height={group.items.length * rowHeight} viewBox={`0 0 ${indent} ${group.items.length * rowHeight}`} preserveAspectRatio="none">
          <path d={branch(mid(group.items.length - 1))} />
          {group.items.slice(0, -1).map((item, index) =>
            <path key={item.href} d={branch(mid(index), false)} />
          )}
          {open && current >= 0 && <path key={active} className="branch-accent" pathLength={1} d={branch(mid(current))} />}
        </svg>
        <ul className="branch-items">
          {group.items.map(item => <li key={item.href}>
            <SidebarLink {...item} active={active === item.href} />
          </li>)}
        </ul>
      </div>
    </div>
  </section>;
}

export function BranchedMenu({ groups, active }: { groups: Group[]; active: string }) {
  return <div className="nav-items branched-menu">
    {groups.map((group, index) => <BranchGroup key={group.label + (group.items.some(item => item.href === active) ? ":active" : "")}
      group={group} active={active}
      initiallyOpen={index === 0 || group.items.some(item => item.href === active)} />)}
  </div>;
}
