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
            backgroundColor: 'rgba(15, 76, 129, 0.2)',
            borderColor: 'rgb(15, 76, 129)',
            pointBackgroundColor: 'rgb(15, 76, 129)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgb(15, 76, 129)'
          },
          {
            label: 'Target State',
            data: [100, 100, 100, 100],
            backgroundColor: 'rgba(255, 87, 34, 0.1)',
            borderColor: 'rgb(255, 87, 34)',
            borderDash: [5, 5],
            pointBackgroundColor: 'rgba(0, 0, 0, 0)',
            pointBorderColor: 'rgba(0, 0, 0, 0)',
            pointHoverBackgroundColor: 'rgba(0, 0, 0, 0)',
            pointHoverBorderColor: 'rgba(0, 0, 0, 0)'
          }
        ]
      },
      options: {
        scales: {
          r: {
            angleLines: {
              display: true
            },
            suggestedMin: 0,
            suggestedMax: 100,
            ticks: {
              stepSize: 20,
              display: false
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

  return <canvas ref={chartRef} />;
};

export default RadarChart;
