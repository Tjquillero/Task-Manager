import { Progress, Tooltip } from 'antd';

interface TaskPerformanceProps {
  performance?: number | null;
  unit?: string;
}

const TaskPerformance: React.FC<TaskPerformanceProps> = ({
  performance,
  unit,
}) => {
  let status: 'normal' | 'active' | 'exception' | 'success' = 'normal';
  if (performance == null) status = 'normal';
  else if (performance >= 100) status = 'success';
  else if (performance >= 80) status = 'active';
  else status = 'exception';

  return (
    <Tooltip
      title={
        performance == null
          ? 'Sin datos de rendimiento'
          : `Cumplimiento: ${performance.toFixed(1)}%${
              unit ? ' (' + unit + ')' : ''
            }`
      }>
      <Progress
        percent={performance ?? 0}
        status={status}
        format={(p) =>
          performance == null ? 'N/A' : `${performance.toFixed(0)}%`
        }
      />
    </Tooltip>
  );
};

export default TaskPerformance;
