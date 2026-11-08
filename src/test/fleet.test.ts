import { describe, expect, it } from "vitest";
import { maintenanceDue, nextServiceMileage, validateOdometer, vehicleActive } from "@/lib/fleet";

describe("Registro de kilometraje", () => {
  it("no permite reducir el odómetro ni registrar números inválidos", () => {
    expect(validateOdometer(4500, 4200)).toBe(true);
    expect(validateOdometer(4200, 4200)).toBe(true);
    expect(validateOdometer(4199, 4200)).toBe(false);
    expect(validateOdometer(NaN, 4200)).toBe(false);
    expect(validateOdometer(-1, 0)).toBe(false);
    expect(validateOdometer(4200.5, 4200)).toBe(false);
  });
  it("avisa justo al alcanzar el límite configurado", () => {
    expect(maintenanceDue({ mileage: 7499, next_maintenance: 7500 })).toBe(false);
    expect(maintenanceDue({ mileage: 7500, next_maintenance: 7500 })).toBe(true);
    expect(maintenanceDue({ mileage: 7501, next_maintenance: 7500 })).toBe(true);
  });
  it("el siguiente mantenimiento se calcula sin reiniciar el kilometraje", () => {
    expect(nextServiceMileage(12500, 5000)).toBe(17500);
  });
  it("no permite seleccionar un vehículo vencido o con mantenimiento pendiente", () => {
    const v = { id: "1", plate: "ABC-123", soat: "2027-08-15", mileage: 4200, maintenance_interval: 10000, next_maintenance: 10000 };
    expect(vehicleActive(v, "2026-11-08")).toBe(true);
    expect(vehicleActive({ ...v, mileage: 10000 }, "2026-11-08")).toBe(false);
    expect(vehicleActive({ ...v, soat: "2026-10-02" }, "2026-11-08")).toBe(false);
  });
});