import { format } from "date-fns";
import { TrendingUp, Trash2, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Expense, CATEGORY_ICONS, ExpenseCategory } from "@/types/expense";

interface ExpenseTableProps {
  expenses: Expense[];
  todayTotal: number;
  onClear: () => void;
}

export function ExpenseTable({ expenses, todayTotal, onClear }: ExpenseTableProps) {
  return (
    <Card className="animate-slide-up overflow-hidden" style={{ animationDelay: "0.1s" }}>
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
      <CardHeader className="flex flex-row items-center justify-between relative">
        <div className="flex items-center gap-3">
          <div className="icon-badge">
            <Receipt className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="font-display text-xl">Expense History</CardTitle>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4 text-primary" />
              Today:{" "}
              <span className="font-mono font-bold text-primary">
                {todayTotal.toFixed(2)} AVAX
              </span>
            </div>
          </div>
        </div>
        {expenses.length > 0 && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClear}
            className="rounded-xl hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear
          </Button>
        )}
      </CardHeader>
      <CardContent className="relative">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-3xl bg-muted/50 flex items-center justify-center mb-4">
              <span className="text-4xl">📝</span>
            </div>
            <p className="text-foreground font-medium mb-1">No expenses yet</p>
            <p className="text-sm text-muted-foreground">
              Use voice or text input to add your first expense
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-border/60 overflow-hidden bg-card/40">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="font-medium text-muted-foreground">Date</TableHead>
                  <TableHead className="font-medium text-muted-foreground">Amount</TableHead>
                  <TableHead className="font-medium text-muted-foreground">Category</TableHead>
                  <TableHead className="font-medium text-muted-foreground max-w-[200px]">Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((expense, index) => (
                  <TableRow
                    key={expense.id}
                    className="animate-fade-in border-border/40"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {format(new Date(expense.timestamp), "MMM d, HH:mm")}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono font-semibold text-foreground">
                        {expense.amount.toFixed(2)}
                      </span>
                      <span className="ml-1.5 inline-flex items-center rounded-lg bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {expense.currency}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary/50">
                        <span>{CATEGORY_ICONS[expense.category as ExpenseCategory] || "📦"}</span>
                        <span className="capitalize text-sm text-foreground">{expense.category}</span>
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">
                      {expense.description}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}