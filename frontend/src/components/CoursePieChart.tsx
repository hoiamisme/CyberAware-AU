import React from 'react';

interface CoursePieChartProps {
  completed: number;
  active: number;
  notEnrolled: number;
}

const CoursePieChart: React.FC<CoursePieChartProps> = ({ completed, active, notEnrolled }) => {
  const total = completed + active + notEnrolled;
  
  if (total === 0) {
    return (
      <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-600/50 p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-cyan-400 flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
              <span className="text-2xl">📊</span>
            </div>
            Status Kursus
          </h3>
        </div>
        <div className="text-center py-8">
          <div className="text-4xl mb-4">📚</div>
          <p className="text-gray-400">Belum ada data kursus</p>
        </div>
      </div>
    );
  }

  // Calculate percentages and angles
  const completedPercent = (completed / total) * 100;
  const activePercent = (active / total) * 100;
  const notEnrolledPercent = (notEnrolled / total) * 100;

  // Calculate angles for SVG arcs
  const completedAngle = (completed / total) * 360;
  const activeAngle = (active / total) * 360;
  const notEnrolledAngle = (notEnrolled / total) * 360;

  // Helper function to create SVG path for pie slice
  const createArcPath = (startAngle: number, endAngle: number, radius: number = 80) => {
    const start = polarToCartesian(100, 100, radius, endAngle);
    const end = polarToCartesian(100, 100, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", 100, 100,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  let currentAngle = 0;
  const slices = [];

  if (completed > 0) {
    slices.push({
      path: createArcPath(currentAngle, currentAngle + completedAngle),
      color: "rgba(34,197,94,0.8)",
      label: "Selesai",
      value: completed,
      percent: completedPercent
    });
    currentAngle += completedAngle;
  }

  if (active > 0) {
    slices.push({
      path: createArcPath(currentAngle, currentAngle + activeAngle),
      color: "rgba(59,130,246,0.8)",
      label: "Sedang Diikuti",
      value: active,
      percent: activePercent
    });
    currentAngle += activeAngle;
  }

  if (notEnrolled > 0) {
    slices.push({
      path: createArcPath(currentAngle, currentAngle + notEnrolledAngle),
      color: "rgba(251,191,36,0.8)",
      label: "Belum Diikuti",
      value: notEnrolled,
      percent: notEnrolledPercent
    });
  }

  return (
    <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-600/50 p-8 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-cyan-400 flex items-center">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
            <span className="text-2xl">📊</span>
          </div>
          Status Kursus
        </h3>
        <div className="text-sm text-gray-400">
          Total: {total} kursus
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-center space-y-6 lg:space-y-0 lg:space-x-8">
        {/* SVG Pie Chart */}
        <div className="relative">
          <svg width="200" height="200" viewBox="0 0 200 200" className="transform rotate-0">
            {slices.map((slice, index) => (
              <path
                key={index}
                d={slice.path}
                fill={slice.color}
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2"
                className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
              />
            ))}
          </svg>
          
          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{total}</div>
              <div className="text-xs text-gray-400">Total Kursus</div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-4 flex-1">
          {slices.map((slice, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-xl border border-gray-600/30 hover:border-gray-500/50 transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded-full shadow-lg"
                  style={{ backgroundColor: slice.color }}
                ></div>
                <span className="text-white font-medium">{slice.label}</span>
              </div>
              <div className="text-right">
                <div className="text-white font-bold">{slice.value}</div>
                <div className="text-xs text-gray-400">{slice.percent.toFixed(1)}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Summary */}
      <div className="mt-6 pt-6 border-t border-gray-600/30">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-green-500/10 rounded-xl p-3 border border-green-500/20">
            <div className="text-green-400 font-bold text-lg">{completedPercent.toFixed(1)}%</div>
            <div className="text-green-300 text-xs">Completion Rate</div>
          </div>
          <div className="bg-blue-500/10 rounded-xl p-3 border border-blue-500/20">
            <div className="text-blue-400 font-bold text-lg">{activePercent.toFixed(1)}%</div>
            <div className="text-blue-300 text-xs">In Progress</div>
          </div>
          <div className="bg-yellow-500/10 rounded-xl p-3 border border-yellow-500/20">
            <div className="text-yellow-400 font-bold text-lg">{notEnrolledPercent.toFixed(1)}%</div>
            <div className="text-yellow-300 text-xs">Available</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePieChart;
