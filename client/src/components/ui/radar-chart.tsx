import { useEffect, useRef } from 'react';
import { Chart, RadarController, RadialLinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js';

// Register the required components
Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

interface RadarChartProps {
  data: {
    technology: number;
    people: number;
    process: number;
    strategy: number;
  };
}

// Descriptions for each quadrant
const quadrantDescriptions = {
  technology: "Infrastructure, data quality, and technical capabilities for AI adoption",
  people: "Workforce skills, training, and organizational culture for embracing AI",
  process: "Workflows, governance structures, and operational readiness for AI",
  strategy: "Leadership vision, strategic planning, and change management for AI"
};

// Colors for the radar chart
const chartColors = {
  current: {
    fill: 'rgba(15, 76, 129, 0.2)',
    border: 'rgb(15, 76, 129)',
    point: 'rgb(15, 76, 129)'
  },
  target: {
    fill: 'rgba(255, 87, 34, 0.1)',
    border: 'rgb(255, 87, 34)',
    point: 'rgba(0, 0, 0, 0)'
  },
  maturityLevels: [
    { level: 25, color: 'rgba(239, 83, 80, 0.2)' },   // Low: Red
    { level: 50, color: 'rgba(255, 167, 38, 0.2)' },  // Developing: Orange
    { level: 75, color: 'rgba(255, 213, 79, 0.2)' },  // Established: Yellow
    { level: 100, color: 'rgba(102, 187, 106, 0.2)' } // Advanced: Green
  ]
};

const RadarChart = ({ data }: RadarChartProps) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    // Create new chart
    chartInstance.current = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Technology & Data', 'People & Culture', 'Processes & Governance', 'Strategy & Leadership'],
        datasets: [
          {
            label: 'Current State',
            data: [
              data.technology,
              data.people,
              data.process,
              data.strategy
            ],
            backgroundColor: chartColors.current.fill,
            borderColor: chartColors.current.border,
            borderWidth: 2,
            pointBackgroundColor: chartColors.current.point,
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: chartColors.current.point,
            pointRadius: 5,
            pointHoverRadius: 7
          },
          {
            label: 'Target State',
            data: [100, 100, 100, 100],
            backgroundColor: chartColors.target.fill,
            borderColor: chartColors.target.border,
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointBackgroundColor: chartColors.target.point,
            pointBorderColor: chartColors.target.point,
            pointHoverBackgroundColor: chartColors.target.point,
            pointHoverBorderColor: chartColors.target.point,
            pointRadius: 0,
            pointHoverRadius: 0
          }
        ]
      },
      options: {
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.dataset.label || '';
                const value = context.raw as number;
                let tooltipText = `${label}: ${value}%`;
                
                // Add maturity level to the tooltip
                if (value <= 25) {
                  tooltipText += ' (Beginning)';
                } else if (value <= 50) {
                  tooltipText += ' (Developing)';
                } else if (value <= 75) {
                  tooltipText += ' (Established)';
                } else {
                  tooltipText += ' (Advanced)';
                }
                
                return tooltipText;
              },
              afterLabel: function(context) {
                const idx = context.dataIndex;
                const labels = ['technology', 'people', 'process', 'strategy'];
                if (idx >= 0 && idx < labels.length) {
                  return quadrantDescriptions[labels[idx] as keyof typeof quadrantDescriptions];
                }
                return '';
              }
            }
          },
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 15,
              padding: 15,
              font: {
                size: 12
              }
            }
          }
        },
        scales: {
          r: {
            angleLines: {
              display: true,
              color: 'rgba(0, 0, 0, 0.1)'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.1)'
            },
            suggestedMin: 0,
            suggestedMax: 100,
            ticks: {
              stepSize: 25,
              display: true,
              backdropColor: 'rgba(255, 255, 255, 0.8)',
              font: {
                size: 10
              }
            },
            pointLabels: {
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          }
        }
      }
    });

    // Cleanup on unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data]);

  return (
    <div className="radar-chart-container">
      <canvas ref={chartRef} />
      
      <div className="mt-4 text-xs text-neutral-500 grid grid-cols-2 gap-2">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-1"></div>
          <span>Beginning (0-25%)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-orange-500 mr-1"></div>
          <span>Developing (26-50%)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-yellow-500 mr-1"></div>
          <span>Established (51-75%)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
          <span>Advanced (76-100%)</span>
        </div>
      </div>
    </div>
  );
};

export default RadarChart;
