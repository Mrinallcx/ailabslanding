"use client";

import "@rainbow-me/rainbowkit/styles.css";
import { RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { WagmiProvider, createConfig, http, type Config } from "wagmi";
import { injected } from "wagmi/connectors";
import { mainnet } from "wagmi/chains";

const rpcUrl = process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL;

let wagmiConfig: Config | null = null;

function getWagmiConfig(): Config {
  if (wagmiConfig) return wagmiConfig;
  wagmiConfig = createConfig({
    chains: [mainnet],
    connectors: [
      injected({
        target: "metaMask",
      }),
    ],
    transports: {
      [mainnet.id]: http(rpcUrl || undefined),
    },
    multiInjectedProviderDiscovery: false,
    ssr: false,
  });
  return wagmiConfig;
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        staleTime: 60_000,
        gcTime: 5 * 60_000,
      },
    },
  });
}

type Web3ProviderProps = {
  children: ReactNode;
};

export function Web3Provider({ children }: Web3ProviderProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <WagmiProvider config={getWagmiConfig()} reconnectOnMount>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider initialChain={mainnet}>{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}