'use client';
import { useEffect, useState } from 'react';
import {
  Table,
  Avatar,
  Card,
  Empty,
  Tabs,
  Form,
  Input,
  InputNumber,
  Button,
  Popconfirm,
  message,
  Modal,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import supabase from '@/lib/supabase/client';
import { useErrorHandler } from '@/hooks/useErrorHandler';

interface ResourceData {
  id: string;
  full_name: string;
  avatar_url?: string;
  tasks: number;
  completed: number;
  progress: number;
}

interface MaterialData {
  id: string;
  name: string;
  quantity: number;
  description?: string;
  created_at?: string;
}

/**
 * Componente para la gestión de recursos
 * Muestra una tabla con información sobre los recursos y su progreso
 */
export default function ResourceManagement({
  projectId,
}: {
  projectId: string;
}) {
  const [resources, setResources] = useState<ResourceData[]>([]);
  const [editingResource, setEditingResource] = useState<ResourceData | null>(
    null
  );
  const [editForm] = Form.useForm();
  const [materials, setMaterials] = useState<MaterialData[]>([]);
  const [editingMaterial, setEditingMaterial] = useState<MaterialData | null>(
    null
  );
  const [editMaterialForm] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [tab, setTab] = useState<'personal' | 'materiales'>('personal');
  const [form] = Form.useForm();
  const [formPersonal] = Form.useForm();
  const { executeWithErrorHandling } = useErrorHandler();

  // Cargar recursos personales (operativos)
  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('operatives')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false });
        if (!error && data) {
          // Adaptar a ResourceData (sin tareas ni progreso)
          setResources(
            data.map((op: any) => ({
              id: op.id,
              full_name: op.full_name,
              avatar_url: op.avatar_url,
              tasks: 0,
              completed: 0,
              progress: 0,
            }))
          );
        }
      } catch (error) {
        message.error('Error al cargar personal');
      } finally {
        setLoading(false);
      }
    };
    if (projectId) fetchResources();
  }, [projectId]);

  // Agregar personal operativo
  const handleAddPersonal = async (values: {
    full_name: string;
    avatar_url?: string;
  }) => {
    try {
      const { data, error } = await supabase
        .from('operatives')
        .insert([{ ...values, project_id: projectId }]);
      if (error) throw error;
      message.success('Personal agregado');
      formPersonal.resetFields();
      // Recargar
      const { data: newOps } = await supabase
        .from('operatives')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      setResources(
        (newOps || []).map((op: any) => ({
          id: op.id,
          full_name: op.full_name,
          avatar_url: op.avatar_url,
          tasks: 0,
          completed: 0,
          progress: 0,
        }))
      );
    } catch (error) {
      message.error('Error al agregar personal');
    }
  };

  // Cargar materiales
  useEffect(() => {
    const fetchMaterials = async () => {
      setLoadingMaterials(true);
      try {
        const { data, error } = await supabase
          .from('materials')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false });
        if (!error && data) {
          setMaterials(data);
        }
      } catch (error) {
        message.error('Error al cargar materiales');
      } finally {
        setLoadingMaterials(false);
      }
    };
    if (projectId) fetchMaterials();
  }, [projectId]);

  // Columnas para recursos personales
  // Editar personal operativo
  const handleEditPersonal = (record: ResourceData) => {
    setEditingResource(record);
    editForm.setFieldsValue({
      full_name: record.full_name,
      avatar_url: record.avatar_url,
    });
  };

  const handleUpdatePersonal = async () => {
    try {
      const values = await editForm.validateFields();
      if (!editingResource) return;
      const { error } = await supabase
        .from('operatives')
        .update({ full_name: values.full_name, avatar_url: values.avatar_url })
        .eq('id', editingResource.id);
      if (error) throw error;
      message.success('Personal actualizado');
      setEditingResource(null);
      // Recargar
      const { data: newOps } = await supabase
        .from('operatives')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      setResources(
        (newOps || []).map((op: any) => ({
          id: op.id,
          full_name: op.full_name,
          avatar_url: op.avatar_url,
          tasks: 0,
          completed: 0,
          progress: 0,
        }))
      );
    } catch (error) {
      message.error('Error al actualizar personal');
    }
  };

  const handleCancelEdit = () => {
    setEditingResource(null);
  };

  const handleDeletePersonal = async (id: string) => {
    try {
      const { error } = await supabase.from('operatives').delete().eq('id', id);
      if (error) throw error;
      message.success('Personal eliminado');
      setResources((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      message.error('Error al eliminar personal');
    }
  };

  const columns: ColumnsType<ResourceData> = [
    {
      title: 'Nombre',
      dataIndex: 'full_name',
      key: 'name',
      render: (text: string, record: ResourceData) => (
        <div className='flex items-center'>
          <Avatar src={record.avatar_url} className='mr-3'>
            {text?.[0]}
          </Avatar>
          <span className='font-medium'>{text}</span>
        </div>
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      align: 'center',
      render: (_: any, record: ResourceData) => (
        <>
          <Button
            size='small'
            onClick={() => handleEditPersonal(record)}
            style={{ marginRight: 8 }}>
            Editar
          </Button>
          <Popconfirm
            title='¿Eliminar personal?'
            onConfirm={() => handleDeletePersonal(record.id)}
            okText='Sí'
            cancelText='No'>
            <Button danger size='small'>
              Eliminar
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  // Columnas para materiales
  const handleEditMaterial = (record: MaterialData) => {
    setEditingMaterial(record);
    editMaterialForm.setFieldsValue({
      name: record.name,
      quantity: record.quantity,
      description: record.description,
    });
  };

  const handleUpdateMaterial = async () => {
    try {
      const values = await editMaterialForm.validateFields();
      if (!editingMaterial) return;
      const { error } = await supabase
        .from('materials')
        .update({
          name: values.name,
          quantity: values.quantity,
          description: values.description,
        })
        .eq('id', editingMaterial.id);
      if (error) throw error;
      message.success('Material actualizado');
      setEditingMaterial(null);
      // Recargar materiales
      const { data: newMaterials } = await supabase
        .from('materials')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      setMaterials(newMaterials || []);
    } catch (error) {
      message.error('Error al actualizar material');
    }
  };

  const handleCancelEditMaterial = () => {
    setEditingMaterial(null);
  };

  const materialColumns: ColumnsType<MaterialData> = [
    { title: 'Nombre', dataIndex: 'name', key: 'name' },
    {
      title: 'Cantidad',
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
    },
    { title: 'Descripción', dataIndex: 'description', key: 'description' },
    {
      title: 'Creado',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (v) => (v ? new Date(v).toLocaleString() : ''),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      align: 'center',
      render: (_: any, record: MaterialData) => (
        <>
          <Button
            size='small'
            onClick={() => handleEditMaterial(record)}
            style={{ marginRight: 8 }}>
            Editar
          </Button>
          <Popconfirm
            title='¿Eliminar material?'
            onConfirm={() => handleDeleteMaterial(record.id)}
            okText='Sí'
            cancelText='No'>
            <Button danger size='small'>
              Eliminar
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  // Agregar material
  const handleAddMaterial = async (values: {
    name: string;
    quantity: number;
    description?: string;
  }) => {
    try {
      const { data, error } = await supabase
        .from('materials')
        .insert([{ ...values, project_id: projectId }]);
      if (error) throw error;
      message.success('Material agregado');
      form.resetFields();
      // Recargar materiales
      const { data: newMaterials } = await supabase
        .from('materials')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      setMaterials(newMaterials || []);
    } catch (error) {
      message.error('Error al agregar material');
    }
  };

  // Eliminar material
  const handleDeleteMaterial = async (id: string) => {
    try {
      const { error } = await supabase.from('materials').delete().eq('id', id);
      if (error) throw error;
      message.success('Material eliminado');
      setMaterials((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      message.error('Error al eliminar material');
    }
  };

  return (
    <Card className='bg-white p-4 rounded-lg shadow'>
      <Tabs
        activeKey={tab}
        onChange={(k) => setTab(k as 'personal' | 'materiales')}
        items={[
          {
            key: 'personal',
            label: 'Personal',
            children: (
              <>
                <Form
                  form={formPersonal}
                  layout='inline'
                  onFinish={handleAddPersonal}
                  className='mb-4'>
                  <Form.Item
                    name='full_name'
                    rules={[{ required: true, message: 'Nombre requerido' }]}>
                    <Input placeholder='Nombre del personal' />
                  </Form.Item>
                  <Form.Item name='avatar_url'>
                    <Input placeholder='URL de avatar (opcional)' />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' htmlType='submit'>
                      Agregar
                    </Button>
                  </Form.Item>
                </Form>
                <Table
                  columns={columns}
                  dataSource={resources}
                  loading={loading}
                  rowKey='id'
                  pagination={false}
                  size='middle'
                  className='resource-table'
                  locale={{
                    emptyText: (
                      <Empty description='No hay personal registrado' />
                    ),
                  }}
                />
                <Modal
                  open={!!editingResource}
                  title='Editar personal'
                  onCancel={handleCancelEdit}
                  onOk={handleUpdatePersonal}
                  okText='Guardar'
                  cancelText='Cancelar'>
                  <Form form={editForm} layout='vertical'>
                    <Form.Item
                      name='full_name'
                      label='Nombre'
                      rules={[{ required: true, message: 'Nombre requerido' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name='avatar_url' label='URL de avatar'>
                      <Input />
                    </Form.Item>
                  </Form>
                </Modal>
              </>
            ),
          },
          {
            key: 'materiales',
            label: 'Materiales',
            children: (
              <>
                <Form
                  form={form}
                  layout='inline'
                  onFinish={handleAddMaterial}
                  className='mb-4'>
                  <Form.Item
                    name='name'
                    rules={[{ required: true, message: 'Nombre requerido' }]}>
                    <Input placeholder='Nombre del material' />
                  </Form.Item>
                  <Form.Item
                    name='quantity'
                    rules={[
                      {
                        required: true,
                        type: 'number',
                        min: 1,
                        message: 'Cantidad válida',
                      },
                    ]}>
                    <InputNumber min={1} placeholder='Cantidad' />
                  </Form.Item>
                  <Form.Item name='description'>
                    <Input placeholder='Descripción (opcional)' />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' htmlType='submit'>
                      Agregar
                    </Button>
                  </Form.Item>
                </Form>
                <Table
                  columns={materialColumns}
                  dataSource={materials}
                  loading={loadingMaterials}
                  rowKey='id'
                  pagination={false}
                  size='middle'
                  className='material-table'
                  locale={{
                    emptyText: (
                      <Empty description='No hay materiales registrados' />
                    ),
                  }}
                />
                <Modal
                  open={!!editingMaterial}
                  title='Editar material'
                  onCancel={handleCancelEditMaterial}
                  onOk={handleUpdateMaterial}
                  okText='Guardar'
                  cancelText='Cancelar'>
                  <Form form={editMaterialForm} layout='vertical'>
                    <Form.Item
                      name='name'
                      label='Nombre'
                      rules={[{ required: true, message: 'Nombre requerido' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item
                      name='quantity'
                      label='Cantidad'
                      rules={[
                        {
                          required: true,
                          type: 'number',
                          min: 1,
                          message: 'Cantidad válida',
                        },
                      ]}>
                      <InputNumber min={1} />
                    </Form.Item>
                    <Form.Item name='description' label='Descripción'>
                      <Input />
                    </Form.Item>
                  </Form>
                </Modal>
              </>
            ),
          },
        ]}
      />
    </Card>
  );
}
