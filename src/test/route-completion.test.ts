import { beforeEach, describe, expect, it, vi } from "vitest";
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { finishRoute } from "@/lib/fleet-queries";

describe("Terminar ruta", () => {
  beforeEach(() => rpc.mockReset());
  it("termina únicamente la asignación elegida sin enviar cambios al kilometraje", async () => {
    rpc.mockResolvedValue({ error: null });
    await finishRoute("e896491c-f776-4ec2-a541-3f7f393411b6");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("complete_fleet_route", { assignment_id: "e896491c-f776-4ec2-a541-3f7f393411b6" });
  });
  it("no informa éxito si la ruta no se puede terminar", async () => {
    const error = new Error("Asignación no disponible");
    rpc.mockResolvedValue({ error });
    await expect(finishRoute("missing")).rejects.toBe(error);
  });
});