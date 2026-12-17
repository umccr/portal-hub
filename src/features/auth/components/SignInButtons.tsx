import { useState } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CHOOSER_LABEL, providerLabel } from '../utils/identity-providers';

interface SignInButtonsProps {
  /** Provider names from `VITE_COG_IDENTITY_PROVIDERS`; empty shows one button for Cognito's chooser. */
  providers: readonly string[];
  isLoading: boolean;
  onSignIn: (provider?: string) => void;
}

/** One button per configured identity provider, or a single "Sign in" when none is configured. */
export function SignInButtons({ providers, isLoading, onSignIn }: SignInButtonsProps) {
  // `undefined` is the chooser button; `null` means no button has been pressed.
  const [pressed, setPressed] = useState<string | undefined | null>(null);
  const choices: (string | undefined)[] = providers.length > 0 ? [...providers] : [undefined];

  return (
    <div className='space-y-3'>
      {choices.map((provider) => {
        const label = provider ? providerLabel(provider) : CHOOSER_LABEL;
        const isRedirecting = isLoading && pressed === provider;
        return (
          <Button
            key={provider ?? '__chooser__'}
            type='button'
            data-provider={provider ?? ''}
            onClick={() => {
              setPressed(provider);
              onSignIn(provider);
            }}
            disabled={isLoading}
            size='lg'
            className='w-full gap-3 border border-slate-700 bg-white/7 py-5 text-sm font-medium text-white shadow-sm transition-all hover:bg-white/12 focus-visible:ring-blue-500/40 disabled:opacity-60'
          >
            {isRedirecting ? (
              <Loader2 className='h-5 w-5 animate-spin' />
            ) : (
              <LogIn className='h-5 w-5' />
            )}
            {isRedirecting ? 'Redirecting…' : label}
          </Button>
        );
      })}
    </div>
  );
}
