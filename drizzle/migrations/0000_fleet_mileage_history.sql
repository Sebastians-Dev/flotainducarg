CREATE TABLE public.fleet_vehicles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), plate text NOT NULL, soat date NOT NULL, mileage integer NOT NULL DEFAULT 0 CHECK (mileage >= 0), maintenance_interval integer NOT NULL DEFAULT 10000 CHECK (maintenance_interval > 0), next_maintenance integer NOT NULL DEFAULT 10000 CHECK (next_maintenance > 0), UNIQUE(user_id, plate), UNIQUE(id, user_id)
);
GRANT SELECT, INSERT, UPDATE ON public.fleet_vehicles TO authenticated;
GRANT ALL ON public.fleet_vehicles TO service_role;
ALTER TABLE public.fleet_vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY vehicles_select ON public.fleet_vehicles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY vehicles_insert ON public.fleet_vehicles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY vehicles_update ON public.fleet_vehicles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TABLE public.fleet_assignments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), vehicle_id uuid NOT NULL, driver text NOT NULL, plate text NOT NULL, route text NOT NULL, mileage integer NOT NULL CHECK (mileage >= 0), assigned_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(vehicle_id, user_id) REFERENCES public.fleet_vehicles(id, user_id)
);
GRANT SELECT, INSERT ON public.fleet_assignments TO authenticated;
GRANT ALL ON public.fleet_assignments TO service_role;
ALTER TABLE public.fleet_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY assignments_select ON public.fleet_assignments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY assignments_insert ON public.fleet_assignments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE FUNCTION public.validate_vehicle_mileage() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.mileage < OLD.mileage THEN RAISE EXCEPTION 'El kilometraje no puede disminuir'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER vehicle_mileage_check BEFORE UPDATE ON public.fleet_vehicles FOR EACH ROW EXECUTE FUNCTION public.validate_vehicle_mileage();
CREATE FUNCTION public.record_assignment_mileage() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE vehicle public.fleet_vehicles;
BEGIN
 SELECT * INTO vehicle FROM public.fleet_vehicles WHERE id = NEW.vehicle_id AND user_id = auth.uid() FOR UPDATE;
 IF NOT FOUND OR NEW.user_id <> auth.uid() THEN RAISE EXCEPTION 'Vehículo no disponible'; END IF;
 IF vehicle.soat < CURRENT_DATE THEN RAISE EXCEPTION 'El SOAT está vencido'; END IF;
 IF vehicle.mileage >= vehicle.next_maintenance THEN RAISE EXCEPTION 'El vehículo requiere mantenimiento'; END IF;
 IF NEW.mileage < vehicle.mileage THEN RAISE EXCEPTION 'El kilometraje no puede disminuir'; END IF;
 IF length(trim(NEW.driver)) = 0 OR length(trim(NEW.route)) = 0 THEN RAISE EXCEPTION 'Conductor y ruta son obligatorios'; END IF;
 NEW.plate := vehicle.plate;
 NEW.assigned_at := now();
 UPDATE public.fleet_vehicles SET mileage = NEW.mileage WHERE id = vehicle.id;
 RETURN NEW;
END $$;
CREATE TRIGGER assignment_mileage_record BEFORE INSERT ON public.fleet_assignments FOR EACH ROW EXECUTE FUNCTION public.record_assignment_mileage();
CREATE FUNCTION public.complete_vehicle_maintenance(vehicle_id uuid) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 UPDATE public.fleet_vehicles SET next_maintenance = mileage + maintenance_interval WHERE id = vehicle_id AND user_id = auth.uid() AND mileage >= next_maintenance;
 IF NOT FOUND THEN RAISE EXCEPTION 'No hay mantenimiento pendiente'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.complete_vehicle_maintenance(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_vehicle_maintenance(uuid) TO authenticated;
CREATE FUNCTION public.initialize_fleet_examples() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.fleet_vehicles(user_id,plate,soat,mileage) VALUES (NEW.id,'ABC-123','2027-08-15',4200);
 INSERT INTO public.fleet_vehicles(user_id,plate,soat,mileage) VALUES (NEW.id,'XYZ-789','2026-10-02',6850);
 INSERT INTO public.fleet_vehicles(user_id,plate,soat,mileage) VALUES (NEW.id,'JKL-456','2027-03-30',10500);
 RETURN NEW;
END $$;
CREATE TRIGGER initialize_fleet_after_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.initialize_fleet_examples();
CREATE INDEX fleet_assignments_owner_date ON public.fleet_assignments(user_id, assigned_at DESC);
