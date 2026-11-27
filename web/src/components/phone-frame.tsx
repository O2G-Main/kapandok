import { Iphone } from '@/components/ui/iphone';
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return <div className="phone-frame"><Iphone>{children}</Iphone></div>;
}
