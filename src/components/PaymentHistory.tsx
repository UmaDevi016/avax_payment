import { format } from "date-fns";
import { ExternalLink, CheckCircle2, Clock, XCircle, Link2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Payment } from "@/types/expense";

interface PaymentHistoryProps {
  payments: Payment[];
}

const StatusIcon = ({ status }: { status: Payment["status"] }) => {
  switch (status) {
    case "confirmed":
      return <CheckCircle2 className="h-5 w-5 text-success" />;
    case "pending":
      return <Clock className="h-5 w-5 text-warning animate-pulse" />;
    case "failed":
      return <XCircle className="h-5 w-5 text-destructive" />;
  }
};

const statusStyles = {
  confirmed: "bg-success/10 border-success/20",
  pending: "bg-warning/10 border-warning/20",
  failed: "bg-destructive/10 border-destructive/20",
};

export function PaymentHistory({ payments }: PaymentHistoryProps) {
  const formatAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <Card className="animate-slide-up overflow-hidden" style={{ animationDelay: "0.3s" }}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 to-transparent pointer-events-none" />
      <CardHeader className="relative">
        <div className="flex items-center gap-3">
          <div className="icon-badge">
            <Link2 className="w-5 h-5 text-primary" />
          </div>
          <CardTitle className="font-display text-xl">Payment History</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="relative">
        {payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-3xl bg-muted/50 flex items-center justify-center mb-4">
              <span className="text-4xl">🔗</span>
            </div>
            <p className="text-foreground font-medium mb-1">No payments yet</p>
            <p className="text-sm text-muted-foreground">
              AVAX payments to merchants will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment, index) => (
              <div
                key={payment.id}
                className={`flex items-center justify-between rounded-2xl border p-4 transition-all hover:scale-[1.01] animate-fade-in ${statusStyles[payment.status]}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center">
                    <StatusIcon status={payment.status} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold capitalize text-foreground">
                        {payment.merchant}
                      </span>
                      <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md">
                        {payment.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono mt-1">
                      <span>{formatAddress(payment.from)}</span>
                      <span className="text-primary">→</span>
                      <span>{formatAddress(payment.to)}</span>
                      <span className="text-muted-foreground/60">•</span>
                      <span>{format(new Date(payment.timestamp), "MMM d, HH:mm")}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono font-bold text-lg text-primary">
                    {payment.amount.toFixed(2)} <span className="text-sm text-muted-foreground">AVAX</span>
                  </span>
                  <a
                    href={`https://testnet.snowtrace.io/tx/${payment.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-card border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}