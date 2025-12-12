import { useState } from "react";
import { Send, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";

export function TransferForm() {
  const { isConnected, address, isCorrectNetwork } = useWallet();
  const [receiverAddress, setReceiverAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [isSending, setIsSending] = useState(false);

  const isValidAddress = (addr: string) => /^0x[a-fA-F0-9]{40}$/.test(addr);

  const handleTransfer = async () => {
    console.log("Transfer initiated");
    
    // Validation
    if (!isConnected || !address) {
      console.error("Wallet not connected");
      toast.error("Please connect your wallet first");
      return;
    }

    if (!isCorrectNetwork) {
      console.error("Wrong network");
      toast.error("Please switch to Avalanche Fuji network");
      return;
    }

    if (!isValidAddress(receiverAddress)) {
      console.error("Invalid address:", receiverAddress);
      toast.error("Please enter a valid receiver address");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      console.error("Invalid amount:", amount);
      toast.error("Please enter a valid amount");
      return;
    }

    setIsSending(true);
    console.log("Sending transaction...");

    try {
      // Convert AVAX to wei (1 AVAX = 1e18 wei)
      const weiAmount = `0x${(amountNum * 1e18).toString(16)}`;
      console.log("Amount in wei:", weiAmount);

      // Get current nonce
      const nonce = await window.ethereum?.request({
        method: 'eth_getTransactionCount',
        params: [address, 'latest'],
      });
      console.log("Current nonce:", nonce);

      // Get gas price
      const gasPrice = await window.ethereum?.request({
        method: 'eth_gasPrice',
        params: [],
      });
      console.log("Gas price:", gasPrice);

      // Prepare transaction
      const txParams = {
        from: address,
        to: receiverAddress,
        value: weiAmount,
        gas: '0x5208', // 21000 gas limit for basic transfer
        gasPrice: gasPrice,
        nonce: nonce,
      };
      console.log("Transaction params:", txParams);

      // Send transaction
      const txHash = await window.ethereum?.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      });
      console.log("Transaction hash:", txHash);

      // Wait for transaction receipt
      let receipt;
      const checkInterval = 1000; // 1 second
      const maxAttempts = 30; // 30 seconds timeout
      let attempts = 0;

      while (!receipt && attempts < maxAttempts) {
        try {
          receipt = await window.ethereum?.request({
            method: 'eth_getTransactionReceipt',
            params: [txHash],
          });
          
          if (!receipt) {
            await new Promise(resolve => setTimeout(resolve, checkInterval));
            attempts++;
            console.log(`Waiting for transaction confirmation (${attempts}/${maxAttempts})...`);
          }
        } catch (err) {
          console.error("Error checking transaction receipt:", err);
          break;
        }
      }

      if (receipt) {
        console.log("Transaction receipt:", receipt);
        if (receipt.status === '0x1') {
          toast.success(
            <div className="flex flex-col gap-1">
              <span>Transaction successful!</span>
              <a
                href={`https://testnet.snowtrace.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary underline hover:no-underline"
              >
                View on Snowtrace →
              </a>
            </div>
          );
          setReceiverAddress("");
          setAmount("");
        } else {
          throw new Error("Transaction failed");
        }
      } else {
        throw new Error("Transaction timeout. Please check your wallet or the explorer.");
      }
    } catch (error: any) {
      console.error("Transaction error:", error);
      
      let errorMessage = "Transaction failed";
      if (error.code === 4001) {
        errorMessage = "Transaction rejected by user";
      } else if (error.code === -32603) {
        errorMessage = "Transaction was rejected";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          <span>{errorMessage}</span>
        </div>
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Receiver Address</label>
        <Input
          type="text"
          placeholder="0x..."
          value={receiverAddress}
          onChange={(e) => setReceiverAddress(e.target.value.trim())}
          disabled={isSending}
          className="font-mono text-sm"
        />
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Amount (AVAX)</label>
        <Input
          type="number"
          step="0.000000000000000001"
          min="0"
          placeholder="0.0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={isSending}
        />
      </div>
      
      <Button
        onClick={handleTransfer}
        disabled={!isConnected || isSending || !receiverAddress || !amount}
        className="w-full"
      >
        {isSending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Send
          </>
        )}
      </Button>
    </div>
  );
}