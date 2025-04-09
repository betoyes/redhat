import { useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';

// Register Chart.js components
Chart.register(ArcElement, Tooltip, Legend, DoughnutController);

interface ScoreChartProps {
  score: number;
  size?: number;
}

const ScoreChart = ({ score, size = 150 }: ScoreChartProps) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  
  // Determine color based on score (10-100 scale)
  const getScoreColor = (score: number) => {
    if (score < 30) return { bg: 'rgb(239, 83, 80)', text: '#d32f2f' }; // Red - Weak
    if (score < 50) return { bg: 'rgb(255, 167, 38)', text: '#ef6c00' }; // Orange - Basic
    if (score < 70) return { bg: 'rgb(255, 213, 79)', text: '#f9a825' }; // Yellow - Intermediate 
    return { bg: 'rgb(102, 187, 106)', text: '#2e7d32' }; // Green - Advanced
  };
  
  // Get maturity label based on score (10-100 scale)
  const getMaturityLabel = (score: number) => {
    if (score < 30) return 'Weak';
    if (score < 50) return 'Basic';
    if (score < 70) return 'Intermediate';
    return 'Advanced';
  };
  
  useEffect(() => {
    if (!chartRef.current) return;
    
    // Destroy existing chart if it exists
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;
    
    const scoreColor = getScoreColor(score);
    const remaining = 100 - score;
    
    // Create new doughnut chart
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
          borderWidth: 1
        }]
      },
      options: {
        cutout: '75%',
        plugins: {
          tooltip: {
            enabled: false
          },
          legend: {
            display: false
          }
        },
        responsive: true,
        maintainAspectRatio: true
      }
    });
    
    // Add score text in center
    const centerX = chartRef.current.width / 2;
    const centerY = chartRef.current.height / 2;
    
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = scoreColor.text;
    ctx.fillText(`${score}`, centerX, centerY);  // Just show the number without %
    
    // Add maturity label below score
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#666';
    ctx.fillText(getMaturityLabel(score), centerX, centerY + 20);
    
    // Cleanup on unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [score]);
  
  return (
    <div className="score-chart" style={{ width: `${size}px`, height: `${size}px` }}>
      <canvas ref={chartRef} width={size} height={size} />
    </div>
  );
};

export default ScoreChart;