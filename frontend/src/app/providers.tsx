import { type ReactNode } from 'react';
import { ThemeProviderWrapper } from '../theme/theme';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return <ThemeProviderWrapper>{children}</ThemeProviderWrapper>;
}