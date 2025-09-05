'use client';
import { use } from 'react';
import Tabs from '../Tabs';

export default function CollaboratorsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  return (
    <div className='p-6'>
      <Tabs projectId={projectId} />
      <h1 className='text-2xl font-bold mb-6'>Colaboradores</h1>
      {/* Aquí irá tu componente de colaboradores */}
    </div>
  );
}
