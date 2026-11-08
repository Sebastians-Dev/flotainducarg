import { z } from "zod";

export type Vehicle = { id: string; plate: string; soat: string; mileage: number; maintenance_interval: number; next_maintenance: number };
export type Assignment = { id: string; driver: string; plate: string; route: string; mileage: number; assigned_at: string; completed_at: string | null };
export const mileageSchema = z.number().int().min(0).max(2147483647);
export const thresholdSchema = z.number().int().min(1).max(2147483647);
export const kmText = (km: number) => `${km.toLocaleString("es-CO")} km`;
export function maintenanceDue(vehicle: Pick<Vehicle, "mileage" | "next_maintenance">) {
  return vehicle.mileage >= vehicle.next_maintenance;
}
export function vehicleActive(vehicle: Vehicle, today: string) {
  return vehicle.soat >= today && !maintenanceDue(vehicle);
}
export function validateOdometer(value: number, previous: number) {
  return mileageSchema.safeParse(value).success && value >= previous;
}
export function nextServiceMileage(mileage: number, interval: number) {
  return mileage + interval;
}