// Componente mínimo temporal para evitar errores de importación
export default function ProjectInvitations({
  projectId,
}: {
  projectId: string;
}) {
  return (
    <div className='border p-4 bg-gray-50 text-gray-400 text-center'>
      [Invitaciones de colaboradores aquí para el proyecto {projectId}]
    </div>
  );
}
