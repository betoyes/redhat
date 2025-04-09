import { useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
Chart.register(ArcElement, Tooltip, Legend);

interface ScoreChartProps {
  score: number;
  size?: number;
}

const ScoreChart = ({ score, size = 150 }: ScoreChartProps) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  
  // Determine color based on score
  const getScoreColor = (score: number) => {
    if (score < 25) return { bg: 'rgb(239, 83, 80)', text: '#d32f2f' }; // Red
    if (score < 50) return { bg: 'rgb(255, 167, 38)', text: '#ef6c00' }; // Orange
    if (score < 75) return { bg: 'rgb(255, 213, 79)', text: '#f9a825' }; // Yellow
    return { bg: 'rgb(102, 187, 106)', text: '#2e7d32' }; // Green
  };
  
  // Get maturity label based on score
  const getMaturityLabel = (score: number) => {
    if (score < 25) return 'Beginning';
    if (score < 50) return 'Developing';
    if (score < 75) return 'Established';
    return 'Advanced';
  };
  
  const scoreColor = getScoreColor(score);
  
  useEffect(() => {
    if (!chartRef.current) return;
    
    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;
    
    // Calculate the remaining segment (out of 100)
    const remaining = 100 - score;
    
    // Create doughnut chart for the score
    chartInstance.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Score', 'Remaining'],
        datasets: [{
          data: [score, remaining],
          backgroundColor: [
            scoreColor.bg,
            'rgb(224, 224, 224)'
          ],
          borderColor: [
            scoreColor.bg,
            'rgb(224, 224, 224)'
          ],
          borderWidth: 1,
          cutout: '75%'
        }]
      },
      options: {
        plugins: {
          tooltip: {
            enabled: false
          },
          legend: {
            display: false
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true
        },
        responsive: true,
        maintainAspectRatio: true
      }
    });
    
    // Add score text in the center
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = scoreColor.text;
    const centerX = chartRef.current.width / 2;
    const centerY = chartRef.current.height / 2;
    ctx.fillText(`${score}%`, centerX, centerY);
    
    // Add maturity label
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#666';
    ctx.fillText(getMaturityLabel(score), centerX, centerY + 20);
    
    // Cleanup on unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [score, scoreColor]);
  
  return (
    <div className="score-chart" style={{ width: `${size}px`, height: `${size}px` }}>
      <canvas ref={chartRef} width={size} height={size} />
    </div>
  );
};

export default ScoreChart;