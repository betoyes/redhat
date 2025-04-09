import React from 'react';
import { Card } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Label,
  LabelList,
} from 'recharts';
import { Info } from 'lucide-react';
import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// Define the benchmark data structure
export interface BenchmarkData {
  category: string;
  userScore: number;
  industryAvg: number;
  topPerformers: number;
  description?: string;
}

interface BenchmarkComparisonProps {
  data: BenchmarkData[];
  industry: string;
  className?: string;
}

export default function BenchmarkComparison({
  data,
  industry,
  className,
}: BenchmarkComparisonProps) {
  // Transform data to recharts format
  const chartData = data.map((item) => ({
    name: item.category,
    'Your Score': item.userScore,
    'Industry Average': item.industryAvg,
    'Top Performers': item.topPerformers,
    description: item.description,
  }));

  return (
    <div className={className}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-medium text-neutral-900">
          Industry Benchmark Comparison
        </h3>
        <div className="text-sm text-neutral-500">
          {industry} industry benchmarks
        </div>
      </div>

      <Card className="p-4">
        <div className="mb-4">
          <p className="text-sm text-neutral-600">
            Compare your scores against industry averages and top performers in your sector.
            This helps identify gaps and opportunities for improvement.
          </p>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
            <XAxis type="number" domain={[0, 100]} tickCount={6}>
              <Label value="Score (%)" offset={-5} position="insideBottom" />
            </XAxis>
            <YAxis
              dataKey="name"
              type="category"
              axisLine={false}
              tickLine={false}
              width={90}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, '']}
              labelFormatter={(label) => {
                const item = data.find((d) => d.category === label);
                return (
                  <div>
                    <div className="font-medium">{label}</div>
                    {item?.description && (
                      <div className="text-xs mt-1 max-w-[250px]">{item.description}</div>
                    )}
                  </div>
                );
              }}
            />
            <Legend />
            <Bar
              dataKey="Your Score"
              fill="#2563eb"
              radius={[0, 4, 4, 0]}
              barSize={20}
            >
              <LabelList dataKey="Your Score" position="right" formatter={(v: number) => `${v}%`} />
            </Bar>
            <Bar
              dataKey="Industry Average"
              fill="#94a3b8"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
            <Bar
              dataKey="Top Performers"
              fill="#10b981"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.map((item, i) => (
            <div key={i} className="p-3 border rounded-lg">
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-medium text-neutral-900 mb-1">
                  {item.category}
                </h4>
                {item.description && (
                  <TooltipProvider>
                    <UITooltip>
                      <TooltipTrigger asChild>
                        <Info size={16} className="text-neutral-400 hover:text-neutral-700 flex-shrink-0 mt-0.5" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-[250px] text-xs">{item.description}</p>
                      </TooltipContent>
                    </UITooltip>
                  </TooltipProvider>
                )}
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex gap-2 items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                  <span className="text-sm font-medium">{item.userScore}%</span>
                </div>
                <div className="flex gap-2 items-center">
                  <div className="w-3 h-3 rounded-full bg-slate-400"></div>
                  <span className="text-sm">{item.industryAvg}%</span>
                </div>
                <div className="flex gap-2 items-center">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className="text-sm">{item.topPerformers}%</span>
                </div>
              </div>
              <div className="mt-2 relative w-full h-1.5 bg-slate-100 rounded">
                <div
                  className="absolute top-0 left-0 h-full bg-blue-600 rounded"
                  style={{ width: `${item.userScore}%` }}
                />
                <div
                  className="absolute top-0 h-full w-0.5 bg-slate-400"
                  style={{ left: `${item.industryAvg}%` }}
                />
                <div
                  className="absolute top-0 h-full w-0.5 bg-emerald-500"
                  style={{ left: `${item.topPerformers}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-neutral-500">0%</span>
                <span className="text-[10px] text-neutral-500">100%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}