import React from 'react';

interface DependencyControlsProps {
  selectedTaskId: string | null;
  tasks: any[];
  onDependencyAdded: () => void;
  projectId: string;
  dependencies: any[];
}

const DependencyControls: React.FC<DependencyControlsProps> = () => {
  return (
    <div className='mb-2'>
      {/* Aquí irán los controles de dependencias entre tareas */}
      <span className='text-gray-500 text-sm'>
        Controles de dependencias (próximamente)
      </span>
    </div>
  );
};

export default DependencyControls;
