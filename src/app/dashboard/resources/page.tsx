'use client';
import { useState, useEffect } from 'react';
import { Card, Tabs, Row, Col, Spin, Empty, Button } from 'antd';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase/client';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import ResourceManagement from '@/components/resource/ResourceManagement';
import WorkloadView from '@/components/resource/WorkloadView';

interface Project {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

/**
 * Página principal de recursos
 * Muestra una visión general de los recursos en todos los proyectos
 */
export default function ResourcesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const router = useRouter();

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('id, name, description, created_at')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error al cargar proyectos:', error);
          return;
        }

        setProjects(data || []);

        // Seleccionar el primer proyecto por defecto
        if (data && data.length > 0) {
          setSelectedProjectId(data[0].id);
        }
      } catch (error) {
        console.error('Error al cargar proyectos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const handleProjectSelect = (projectId: string) => {
    setRedirecting(true);
    setSelectedProjectId(projectId);
    // Pequeño timeout para mostrar el loader antes de redirigir
    setTimeout(() => {
      router.push(`/dashboard/projects/${projectId}/resources`);
    }, 100);
  };

  const handleViewProjectDetails = () => {
    if (selectedProjectId) {
      router.push(`/dashboard/projects/${selectedProjectId}/resources`);
    }
  };

  // Mostrar loader si está cargando datos o redireccionando
  if (loading || redirecting) {
    return (
      <div className='flex justify-center items-center p-8 min-h-[400px]'>
        <Spin
          spinning={true}
          tip={
            redirecting
              ? 'Abriendo proyecto...'
              : 'Cargando datos de recursos...'
          }
          size='large'>
          <div style={{ minHeight: 80 }} />
        </Spin>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className='p-6'>
        <h1 className='text-2xl font-bold mb-6'>Gestión de Recursos</h1>
        <Card>
          <Empty
            description='No hay proyectos disponibles'
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
          <div className='flex justify-center mt-4'>
            <Button
              type='primary'
              onClick={() => router.push('/dashboard/projects')}>
              Ir a Proyectos
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className='p-6'>
        <h1 className='text-2xl font-bold mb-6'>Gestión de Recursos</h1>

        <Card className='mb-6'>
          <div className='flex flex-col md:flex-row md:items-center md:justify-between mb-4'>
            <div>
              <h2 className='text-lg font-semibold'>Seleccionar Proyecto</h2>
              <p className='text-gray-500'>
                Selecciona un proyecto para ver sus recursos
              </p>
            </div>
            <div className='mt-4 md:mt-0'>
              <Button
                type='primary'
                onClick={handleViewProjectDetails}
                disabled={!selectedProjectId}>
                Ver Detalles Completos
              </Button>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            {projects.map((project) => (
              <Card
                key={project.id}
                hoverable
                className={`cursor-pointer transition-all ${
                  selectedProjectId === project.id
                    ? 'border-blue-500 shadow-md'
                    : 'border-gray-200'
                }`}
                onClick={() => {
                  setSelectedProjectId(project.id);
                  router.push(`/dashboard/projects/${project.id}/resources`);
                }}>
                <h3 className='text-lg font-medium'>{project.name}</h3>
                {project.description && (
                  <p className='text-gray-500 mt-2 text-sm line-clamp-2'>
                    {project.description}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </Card>

        {selectedProjectId && (
          <Tabs
            defaultActiveKey='1'
            items={[
              {
                key: '1',
                label: 'Resumen de Recursos',
                children: (
                  <Row gutter={[16, 16]}>
                    <Col span={24}>
                      <ResourceManagement projectId={selectedProjectId} />
                    </Col>
                    <Col span={24}>
                      <WorkloadView projectId={selectedProjectId} />
                    </Col>
                  </Row>
                ),
              },
            ]}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
