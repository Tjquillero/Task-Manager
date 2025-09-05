-- Parche para agregar columnas area y unidad a la tabla tasks
ALTER TABLE tasks
ADD COLUMN area NUMERIC;

ALTER TABLE tasks
ADD COLUMN unidad TEXT;
