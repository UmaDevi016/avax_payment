import { Wallet, LogOut, AlertTriangle, Check, ExternalLink, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { useEffect, useState } from "react";

export function WalletConnect() {
  const {
    isConnected,
    address,
    isCorrectNetwork,
    isConnecting,
    connect,
    disconnect,
    switchToFuji,
    hasWallet,
    walletName,
    error
  } = useWallet();

  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (error) {
      setShowError(true);
      const timer = setTimeout(() => setShowError(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const formatAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  if (!hasWallet) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => window.open("https://metamask.io/download/", "_blank")}
            className="gap-2"
          >
            <img src="/metamask.svg" alt="MetaMask" className="h-4 w-4" />
            Install MetaMask
          </Button>
          <Button 
            variant="outline" 
            onClick={() => window.open("https://core.app", "_blank")}
            className="gap-2"
          >
            <img src="/core-wallet.svg" alt="Core Wallet" className="h-4 w-4" />
            Get Core Wallet
          </Button>
        </div>
        {showError && (
          <div className="text-xs text-red-500 animate-fade-in">
            {error}
          </div>
        )}
      </div>
    );
  }

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        {!isCorrectNetwork && (
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={switchToFuji}
            className="rounded-xl gap-2"
            disabled={isConnecting}
          >
            <AlertTriangle className="h-4 w-4" />
            {isConnecting ? "Switching..." : "Switch to Fuji"}
          </Button>
        )}
        <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl px-4 py-2.5 shadow-card">
          <div className={`flex items-center justify-center w-8 h-8 rounded-xl ${isCorrectNetwork ? 'bg-success/10' : 'bg-warning/10'}`}>
            {isCorrectNetwork ? (
              <Check className="h-4 w-4 text-success" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-warning" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-sm font-medium text-foreground">
              {formatAddress(address)}
            </span>
            <span className="text-xs text-muted-foreground">
              {walletName} • {isCorrectNetwork ? "Fuji C-Chain" : "Wrong Network"}
            </span>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={disconnect}
          className="rounded-xl hover:bg-destructive/10 hover:text-destructive"
          disabled={isConnecting}
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button 
        onClick={connect} 
        disabled={isConnecting}
        className="gap-2 rounded-xl bg-gradient-primary hover:opacity-90 transition-opacity shadow-glow"
      >
        {isConnecting ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Connecting...
          </div>
        ) : (
          <>
            <Zap className="h-4 w-4" />
            Connect Wallet
          </>
        )}
      </Button>
      {showError && (
        <div className="text-xs text-red-500 animate-fade-in">
          {error}
        </div>
      )}
    </div>
  );
}