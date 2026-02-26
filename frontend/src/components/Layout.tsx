import React from 'react';
import { Receipt, Heart } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  showBillView?: boolean;
}

export function Layout({ children, showBillView = false }: LayoutProps) {
  const appId = encodeURIComponent(window.location.hostname || 'quickbill-app');
  const caffeineUrl = `https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border/60 shadow-xs">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <img
            src="/assets/generated/app-logo.dim_128x128.png"
            alt="QuickBill logo"
            width={36}
            height={36}
            className="rounded-lg object-contain"
          />
          <div>
            <h1 className="font-display font-bold text-lg leading-tight text-foreground tracking-tight">
              QuickBill
            </h1>
            {!showBillView && (
              <p className="text-xs text-muted-foreground leading-none">
                Fast billing for your business
              </p>
            )}
            {showBillView && (
              <p className="text-xs text-muted-foreground leading-none">
                Bill Receipt
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-card/50 py-4 mt-4">
        <div className="max-w-2xl mx-auto px-4 flex flex-col items-center gap-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            Built with{' '}
            <Heart className="h-3 w-3 fill-destructive text-destructive" />{' '}
            using{' '}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} QuickBill. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
