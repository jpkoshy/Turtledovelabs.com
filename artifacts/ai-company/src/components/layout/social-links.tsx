import type { SVGProps } from 'react';
import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';
import { cn } from '@/lib/utils';

type IconProps = SVGProps<SVGSVGElement>;

function XIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function TikTokIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15z" />
    </svg>
  );
}

const SOCIAL_NETWORKS = [
  { key: 'instagramUrl', name: 'Instagram', Icon: Instagram },
  { key: 'facebookUrl', name: 'Facebook', Icon: Facebook },
  { key: 'linkedinUrl', name: 'LinkedIn', Icon: Linkedin },
  { key: 'xUrl', name: 'X', Icon: XIcon },
  { key: 'youtubeUrl', name: 'YouTube', Icon: Youtube },
  { key: 'tiktokUrl', name: 'TikTok', Icon: TikTokIcon },
] as const;

export function getActiveSocialLinks() {
  return SOCIAL_NETWORKS.flatMap((network) => {
    const href = SITE_CONFIG[network.key].trim();
    return href ? [{ ...network, href }] : [];
  });
}

export function hasSocialLinks() {
  return getActiveSocialLinks().length > 0;
}

export function SocialLinks({
  className,
  iconClassName,
}: {
  className?: string;
  iconClassName?: string;
}) {
  const links = getActiveSocialLinks();
  if (links.length === 0) return null;

  return (
    <nav aria-label="Social media" className={cn('flex items-center', className)}>
      {links.map(({ key, name, href, Icon }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Turtledove Labs on ${name}`}
          className="p-1.5 text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
        >
          <Icon className={cn('w-4 h-4', iconClassName)} aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
