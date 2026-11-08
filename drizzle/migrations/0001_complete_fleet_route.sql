ALTER TABLE public.fleet_assignments ADD COLUMN completed_at timestamptz;
CREATE FUNCTION public.complete_fleet_route(assignment_id uuid) RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE finished_at timestamptz;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Debe iniciar sesión'; END IF;
 UPDATE public.fleet_assignments SET completed_at = now() WHERE id = assignment_id AND user_id = auth.uid() AND completed_at IS NULL RETURNING completed_at INTO finished_at;
 IF finished_at IS NULL THEN
  SELECT completed_at INTO finished_at FROM public.fleet_assignments WHERE id = assignment_id AND user_id = auth.uid();
 END IF;
 IF finished_at IS NULL THEN RAISE EXCEPTION 'Asignación no disponible'; END IF;
 RETURN finished_at;
END $$;
REVOKE ALL ON FUNCTION public.complete_fleet_route(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_fleet_route(uuid) TO authenticated;
COMMENT ON COLUMN public.fleet_assignments.completed_at IS 'Route completion timestamp; only the owner may finish through complete_fleet_route. Assignment snapshots remain immutable.';