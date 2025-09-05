
import { Collapse } from 'antd';
import ResourceAssignment from './ResourceAssignment';

interface ResourceAccordionProps {
  tasks: { id: string; title: string }[];
}

const ResourceAccordion: React.FC<ResourceAccordionProps> = ({ tasks }) => {
  // Usar la prop 'items' para evitar el warning de Ant Design
  const items = tasks.map((task) => ({
    key: task.id,
    label: task.title,
    children: <ResourceAssignment taskId={task.id} />,
  }));
  return <Collapse accordion items={items} />;
};

export default ResourceAccordion;
