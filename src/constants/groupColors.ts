// Paleta de colores para grupos (mismo orden en Gantt y Sidebar)
export const GROUP_COLORS = [
  '#7F3FF7', // morado
  '#00C875', // verde
  '#579BFC', // azul
  '#FFCB00', // amarillo
  '#FF158A', // rosa
  '#A25DDC', // lila
  '#FF5AC4', // fucsia
  '#FDAB3D', // naranja
  '#4ECCC6', // turquesa
  '#E2445C', // rojo
];

// Devuelve el color para un grupo dado un array de nombres de grupo
export function getGroupColor(grupo: string, groupNames: string[]): string {
  const idx = groupNames.indexOf(grupo);
  return GROUP_COLORS[idx % GROUP_COLORS.length];
}
