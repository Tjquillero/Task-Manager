"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import supabase from "@/lib/supabase/client";
import { Card, Spin, Tag, Avatar, Empty } from "antd";
import TaskPerformance from "@/components/resource/TaskPerformance";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  grupo?: string;
  start_date?: string;
  due_date?: string;
}

export default function TaskDetailPage() {
  const { taskId } = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  interface Assignment {
    user_id: string;
    users?: {
      full_name?: string;
      avatar_url?: string;
      email?: string;
    };
  }
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  interface Material {
    material_id: string;
    materials?: {
      name?: string;
      quantity?: number;
    };
  }
  const [materials, setMaterials] = useState<Material[]>([]);
  interface AreaPerformance {
    grupo: string;
    total: number;
    done: number;
    percent: number;
  }
  const [areaPerformance, setAreaPerformance] = useState<AreaPerformance[]>([]);

  useEffect(() => {
    if (!taskId) return;
    setLoading(true);
    const fetchData = async () => {
      // Obtener datos de la tarea
      const { data: taskData } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", taskId)
        .single();
      setTask(taskData);
      // Personal asignado
      const { data: assigned } = await supabase
        .from("task_assignments")
        .select("user_id, users:profiles(full_name, avatar_url, email)")
        .eq("task_id", taskId);
      setAssignments(
        (assigned || []).map((a: { user_id: string; users?: { full_name?: string; avatar_url?: string; email?: string }[] | { full_name?: string; avatar_url?: string; email?: string } }) => ({
          user_id: a.user_id,
          users: Array.isArray(a.users) ? a.users[0] : a.users,
        }))
      );
      // Materiales asignados
      const { data: mats } = await supabase
        .from("task_resources")
        .select("material_id, materials(name, quantity)")
        .eq("task_id", taskId);
      setMaterials(
        (mats || []).map(
          (m: { material_id: string; materials?: { name?: string; quantity?: number }[] | { name?: string; quantity?: number } }) => ({
            material_id: m.material_id,
            materials: Array.isArray(m.materials) ? m.materials[0] : m.materials,
          })
        )
      );
      // Rendimiento por área (grupo)
      if (taskData?.grupo) {
        const { data: perf } = await supabase
          .from("tasks")
          .select("grupo, status")
          .eq("grupo", taskData.grupo);
        // Calcular % completado en el área
        type PerfTask = { grupo: string; status: string };
        const total = perf?.length || 0;
        const done = perf?.filter((t: PerfTask) => t.status === "Listo").length || 0;
        setAreaPerformance([
          {
            grupo: taskData.grupo,
            total,
            done,
            percent: total > 0 ? (done / total) * 100 : 0,
          },
        ]);
      }
      setLoading(false);
    };
    fetchData();
  }, [taskId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Spin tip="Cargando tarea..." />
      </div>
    );
  }
  if (!task) {
    return <Empty description="Tarea no encontrada" />;
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card title={task.title} bordered={false}>
        <div className="mb-2 text-gray-600">{task.description}</div>
        <div className="mb-2">
          <Tag color={task.status === "Listo" ? "green" : task.status === "En Progreso" ? "blue" : "orange"}>
            {task.status}
          </Tag>
          {task.grupo && (
            <Tag color="purple">Área: {task.grupo}</Tag>
          )}
        </div>
        <div className="mb-4 text-xs text-gray-400">
          Inicio: {task.start_date ? new Date(task.start_date).toLocaleDateString() : "-"} | Fin: {task.due_date ? new Date(task.due_date).toLocaleDateString() : "-"}
        </div>
        <h4 className="font-semibold mt-4 mb-2">Personal asignado</h4>
        {assignments.length === 0 ? (
          <div className="text-gray-400 text-xs mb-2">Sin personal asignado</div>
        ) : (
          <div className="flex flex-wrap gap-2 mb-2">
            {assignments.map((a) => (
              <Tag key={a.user_id} color="blue">
                <Avatar size="small" src={a.users?.avatar_url} className="mr-1" />
                {a.users?.full_name || a.user_id}
              </Tag>
            ))}
          </div>
        )}
        <h4 className="font-semibold mt-4 mb-2">Materiales asignados</h4>
        {materials.length === 0 ? (
          <div className="text-gray-400 text-xs mb-2">Sin materiales asignados</div>
        ) : (
          <ul className="list-disc pl-5 text-sm">
            {materials.map((m) => (
              <li key={m.material_id}>
                {m.materials?.name} ({m.materials?.quantity})
              </li>
            ))}
          </ul>
        )}
        <h4 className="font-semibold mt-4 mb-2">Rendimiento del área</h4>
        {areaPerformance.length === 0 ? (
          <div className="text-gray-400 text-xs mb-2">Sin datos de área</div>
        ) : (
          areaPerformance.map((area) => (
            <div key={area.grupo} className="mb-2">
              <div className="text-xs text-gray-500 mb-1">
                {area.grupo}: {area.done} de {area.total} tareas completadas
              </div>
              <TaskPerformance performance={area.percent} />
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
