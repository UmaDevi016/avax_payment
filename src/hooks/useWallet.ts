// src/hooks/useWallet.ts
import { useState, useEffect, useCallback } from "react";

interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: string | null;
  isCorrectNetwork: boolean;
  walletName: string | null;
}

const FUJI_CHAIN_ID = "0xa869"; // 43113 in hex
const FUJI_NETWORK = {
  chainId: FUJI_CHAIN_ID,
  chainName: "Avalanche Fuji C-Chain",
  nativeCurrency: {
    name: "AVAX",
    symbol: "AVAX",
    decimals: 18,
  },
  rpcUrls: ["https://api.avax-test.network/ext/bc/C/rpc"],
  blockExplorerUrls: ["https://testnet.snowtrace.io/"],
};

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    isCorrectNetwork: false,
    walletName: null,
  });
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [hasWallet, setHasWallet] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectWalletName = useCallback(() => {
    if (typeof window.ethereum === "undefined") return null;
    if (window.ethereum.isMetaMask) return "MetaMask";
    if (window.ethereum.isAvalanche || window.ethereum.isCore) return "Core Wallet";
    return "Web3 Wallet";
  }, []);

  const checkConnection = useCallback(async () => {
    if (typeof window.ethereum === "undefined") return;

    try {
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      const chainId = await window.ethereum.request({ method: "eth_chainId" });

      if (accounts && accounts.length > 0) {
        setWallet({
          isConnected: true,
          address: accounts[0],
          chainId,
          isCorrectNetwork: chainId === FUJI_CHAIN_ID,
          walletName: detectWalletName(),
        });
      }
    } catch (error) {
      console.error("Error checking wallet connection:", error);
      setError("Failed to check wallet connection");
    }
  }, [detectWalletName]);

  const connect = async () => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (typeof window.ethereum === "undefined") {
      if (isMobile) {
        window.location.href = 'https://core.app';
      } else {
        window.open("https://metamask.io/download/", "_blank");
      }
      return;
    }

    setIsConnecting(true);
    setError(null);
    
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      const walletName = detectWalletName();

      if (accounts && accounts.length > 0) {
        setWallet({
          isConnected: true,
          address: accounts[0],
          chainId,
          isCorrectNetwork: chainId === FUJI_CHAIN_ID,
          walletName,
        });
      }
    } catch (error: any) {
      console.error("Error connecting wallet:", error);
      if (error.code === 4001) {
        setError("Connection rejected by user");
      } else if (error.code === -32002) {
        setError("Request already pending. Please check your wallet.");
      } else {
        setError(error.message || "Failed to connect wallet");
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    setWallet({
      isConnected: false,
      address: null,
      chainId: null,
      isCorrectNetwork: false,
      walletName: null,
    });
    setError(null);
  };

  const switchToFuji = async () => {
    if (typeof window.ethereum === "undefined") {
      setError("No wallet detected");
      return false;
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: FUJI_CHAIN_ID }],
      });
      return true;
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [FUJI_NETWORK],
          });
          return true;
        } catch (addError: any) {
          console.error("Error adding Fuji network:", addError);
          setError("Failed to add Fuji network to wallet");
          return false;
        }
      } else if (switchError.code === 4001) {
        setError("Network switch was rejected");
        return false;
      } else {
        console.error("Error switching to Fuji:", switchError);
        setError("Failed to switch to Fuji network");
        return false;
      }
    }
  };

  useEffect(() => {
    const checkWallet = () => {
      const hasEth = typeof window !== "undefined" && typeof window.ethereum !== "undefined";
      if (hasEth) {
        setHasWallet(true);
        const walletName = detectWalletName();
        setWallet(prev => ({ ...prev, walletName }));
        checkConnection();
      } else {
        setHasWallet(false);
      }
      return hasEth;
    };

    checkWallet();

    const timeout = setTimeout(checkWallet, 1000);

    const handleInjection = () => {
      if (window.ethereum) {
        setHasWallet(true);
        checkConnection();
      }
    };

    window.addEventListener('ethereum#initialized', handleInjection, { once: true });
    window.addEventListener('coreWallet#initialized', handleInjection, { once: true });

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('ethereum#initialized', handleInjection);
      window.removeEventListener('coreWallet#initialized', handleInjection);
    };
  }, [checkConnection, detectWalletName]);

  useEffect(() => {
    if (typeof window.ethereum === "undefined") return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setWallet(prev => ({
          ...prev,
          address: accounts[0],
          isConnected: true,
        }));
      }
    };

    const handleChainChanged = (chainId: string) => {
      setWallet(prev => ({
        ...prev,
        chainId,
        isCorrectNetwork: chainId === FUJI_CHAIN_ID,
      }));
    };

    const handleDisconnect = () => {
      disconnect();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    window.ethereum.on("disconnect", handleDisconnect);

    return () => {
      if (window.ethereum?.removeListener) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
        window.ethereum.removeListener("disconnect", handleDisconnect);
      }
    };
  }, []);

  return {
    ...wallet,
    isConnecting,
    error,
    connect,
    disconnect,
    switchToFuji,
    hasWallet,
  };
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, handler: (...args: any[]) => void) => void;
      removeListener?: (event: string, handler: (...args: any[]) => void) => void;
      removeAllListeners?: (event: string) => void;
      isMetaMask?: boolean;
      isAvalanche?: boolean;
      isCore?: boolean;
      chainId?: string;
      networkVersion?: string;
      selectedAddress?: string;
    };
  }
}