'use client';

import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { SidebarLink } from './sidebar';

type Item = Omit<ComponentProps<typeof SidebarLink>, 'active'>;

export function BranchedMenu({ groups, active }: {
  groups: { label: string; items: Item[] }[];
  active: string;
}) {
  return <div className="nav-items branched-menu">
    {groups.map(group => {
      const current = group.items.some(item => item.href === active);
      return <details key={group.label + (current ? active : '')} open={true}>
        <summary className="branch-heading">
          <ChevronDown aria-hidden="true" />
          <span className="nav-label">{group.label}</span>
          <span className="sr-only branch-rail-label">{group.label}</span>
        </summary>
        <ul className="branch-items">
          {group.items.map(item => <li key={item.href}>
            <SidebarLink {...item} active={active === item.href} />
          </li>)}
        </ul>
      </details>;
    })}
  </div>;
}
