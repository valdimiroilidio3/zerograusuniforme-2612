import { Toaster } from "@/components/ui/sonner";

interface ProviderProps {
  children: React.ReactNode;
}

export function Provider({ children }: ProviderProps) {
  return (
    <>
      {children}
      <Toaster richColors position="top-right" />
    </>
  );
}
