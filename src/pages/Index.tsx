import { WalletConnect } from "@/components/WalletConnect";
import { VoiceInput } from "@/components/VoiceInput";
import { ExpenseTable } from "@/components/ExpenseTable";
import { TransferForm } from "@/components/TransferForm";
import { PaymentHistory } from "@/components/PaymentHistory";
import { SpendingChart } from "@/components/SpendingChart";
import { useExpenses } from "@/hooks/useExpenses";
import { toast } from "sonner";
import { Mic, Wallet, TrendingUp, ArrowRight, Zap } from "lucide-react";

const Index = () => {
  const { expenses, payments, isProcessing, processExpense, getTodayTotal, clearExpenses } =
    useExpenses();

  const handleProcessExpense = async (text: string) => {
    try {
      const { expense, payment } = await processExpense(text);
      toast.success(
        <div className="flex flex-col gap-1">
          <span>Expense recorded: {expense.amount} {expense.currency}</span>
          {payment && (
            <span className="text-xs text-muted-foreground">
              Payment sent to {payment.merchant}
            </span>
          )}
        </div>
      );
    } catch (error) {
      toast.error("Failed to process expense");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-xl">
        <div className="container mx-auto flex h-18 items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center animate-glow" style={{ background: "var(--gradient-brand)" }}>
                <span className="text-xl font-bold text-primary-foreground">A</span>
              </div>
            </div>
            <div>
              <h1 className="text-lg font-display font-bold text-foreground tracking-tight">AVAX Tracker</h1>
              <p className="text-xs text-muted-foreground">Voice Expense & Payments</p>
            </div>
          </div>
          <WalletConnect />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <section className="mb-20 text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 text-primary text-sm font-medium mb-8 animate-fade-in" style={{ background: "var(--gradient-brand-subtle)" }}>
            <Zap className="w-4 h-4" />
            <span>Avalanche Fuji Testnet</span>
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          </div>
          
          <h1 className="heading-display mb-6 animate-slide-up text-balance">
            <span className="gradient-text">Voice-Powered</span>
            <br />
            <span className="text-foreground">Spending Tracker</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10 animate-fade-in text-balance" style={{ animationDelay: "0.15s" }}>
            Track expenses with your voice or text. Send AVAX payments 
            directly to merchants on the blockchain.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.25s" }}>
            <button 
              className="brand-button flex items-center gap-2"
              onClick={() => document.getElementById('voice-input')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              className="px-6 py-3 rounded-xl border border-border text-foreground font-medium hover:bg-secondary transition-colors"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </button>
          </div>
        </section>

        {/* Stats Row */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {[
            { 
              label: "Today's Spending", 
              value: `${getTodayTotal().toFixed(2)} AVAX`,
              icon: TrendingUp,
              accent: true
            },
            { 
              label: "Total Expenses", 
              value: expenses.length.toString(),
              icon: Mic,
              accent: false
            },
            { 
              label: "Payments Made", 
              value: payments.length.toString(),
              icon: Wallet,
              accent: false
            },
          ].map((stat, index) => (
            <div 
              key={stat.label}
              className="stat-card card-hover animate-scale-in"
              style={{ animationDelay: `${0.1 + index * 0.08}s` }}
            >
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="section-title !mb-2">{stat.label}</p>
                  <p className="text-3xl font-display font-bold text-foreground">{stat.value}</p>
                </div>
                <div className="icon-badge">
                  <stat.icon className={`w-5 h-5 ${stat.accent ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Charts Section */}
        <section className="mb-12 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <SpendingChart expenses={expenses} />
        </section>

        {/* Main Grid */}
        <div id="voice-input" className="grid gap-6 lg:grid-cols-2 scroll-mt-24">
          {/* Left Column */}
          <div className="space-y-6">
            <VoiceInput onSubmit={handleProcessExpense} isProcessing={isProcessing} />
            <TransferForm />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <ExpenseTable
              expenses={expenses}
              todayTotal={getTodayTotal()}
              onClear={clearExpenses}
            />
            <PaymentHistory payments={payments} />
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="mt-24 scroll-mt-24">
          <div className="text-center mb-12">
            <p className="section-title">Why Choose Us</p>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              Powerful Features
            </h2>
          </div>
          
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: "🎤",
                title: "Voice Input",
                description: "Speak naturally to record expenses instantly using browser speech recognition",
              },
              {
                icon: "⛓️",
                title: "On-Chain Payments",
                description: "Send AVAX directly to merchants on Avalanche Fuji with MetaMask",
              },
              {
                icon: "📊",
                title: "Real-time Tracking",
                description: "Monitor your spending patterns with instant expense updates and analytics",
              },
            ].map((feature, index) => (
              <div
                key={feature.title}
                className="feature-card text-center animate-slide-up"
                style={{ animationDelay: `${0.4 + index * 0.1}s` }}
              >
                <span className="text-5xl mb-6 block">{feature.icon}</span>
                <h3 className="text-xl font-display font-semibold mb-3 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 mt-24">
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-brand)" }}>
              <span className="text-sm font-bold text-primary-foreground">A</span>
            </div>
            <span className="font-display font-semibold text-foreground">AVAX Tracker</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built for Avalanche Fuji Testnet • Connect MetaMask to get started
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;