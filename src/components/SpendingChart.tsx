import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Expense, CATEGORY_ICONS, ExpenseCategory } from "@/types/expense";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { BarChart3 } from "lucide-react";

interface SpendingChartProps {
  expenses: Expense[];
}

const CHART_COLORS = [
  "hsl(24, 95%, 53%)",
  "hsl(38, 95%, 55%)",
  "hsl(142, 70%, 45%)",
  "hsl(0, 72%, 51%)",
  "hsl(240, 6%, 50%)",
  "hsl(280, 60%, 50%)",
  "hsl(190, 70%, 45%)",
  "hsl(320, 60%, 50%)",
];

export function SpendingChart({ expenses }: SpendingChartProps) {
  // Group by category
  const categoryData = expenses.reduce((acc, expense) => {
    const category = expense.category as ExpenseCategory;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryData).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2)),
    icon: CATEGORY_ICONS[name as ExpenseCategory] || "📦",
  }));

  // Group by day (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toDateString();
  });

  const dailyData = last7Days.map((dateStr) => {
    const dayExpenses = expenses.filter(
      (e) => new Date(e.timestamp).toDateString() === dateStr
    );
    const total = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
    const date = new Date(dateStr);
    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      amount: parseFloat(total.toFixed(2)),
    };
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-elevated">
          <p className="text-xs text-muted-foreground">{payload[0].payload.day || payload[0].name}</p>
          <p className="text-sm font-medium text-foreground">
            {payload[0].value} AVAX
          </p>
        </div>
      );
    }
    return null;
  };

  if (expenses.length === 0) {
    return (
      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="icon-badge">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-lg font-display font-semibold">Spending Analytics</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="icon-badge w-14 h-14 mb-4">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">No spending data yet</p>
            <p className="text-xs text-muted-foreground">Add expenses to see analytics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/60">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="icon-badge">
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>
          <CardTitle className="text-lg font-display font-semibold">Spending Analytics</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="section-title">Last 7 Days</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 8, right: 0, left: -20, bottom: 0 }}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: "hsl(240, 5%, 50%)", fontSize: 11 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: "hsl(240, 5%, 50%)", fontSize: 11 }}
                  width={40}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(240, 6%, 12%)" }} />
                <Bar 
                  dataKey="amount" 
                  fill="hsl(24, 95%, 53%)" 
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        {pieData.length > 0 && (
          <div>
            <p className="section-title">By Category</p>
            <div className="flex items-center gap-6">
              <div className="h-36 w-36 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={CHART_COLORS[index % CHART_COLORS.length]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 grid grid-cols-2 gap-3">
                {pieData.slice(0, 6).map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div 
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                    />
                    <span className="text-sm text-muted-foreground truncate">
                      {item.icon} {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}