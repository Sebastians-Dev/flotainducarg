import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const vehiclesQuery = queryOptions({
  queryKey: ["fleet-vehicles"],
  queryFn: async () => {
    const { data, error } = await supabase.from("fleet_vehicles").select("id,plate,soat,mileage,maintenance_interval,next_maintenance").order("plate");
    if (error) throw error;
    return data;
  },
});
export const assignmentsQuery = queryOptions({
  queryKey: ["fleet-assignments"],
  queryFn: async () => {
    const { data, error } = await supabase.from("fleet_assignments").select("id,driver,plate,route,mileage,assigned_at").order("assigned_at", { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  },
});