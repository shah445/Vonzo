"use server";

import { getCurrentAdmin } from "@/lib/dal";
import { db } from "@/lib/db";
import {
  turnaroundSchema,
  type ActionResult,
  type TurnaroundInput,
} from "@/lib/validation";
import { catalogChanged, failure, invalid } from "./shared";

export async function saveTurnaround(
  input: TurnaroundInput,
): Promise<ActionResult<{ id: string }>> {
  await getCurrentAdmin();

  const parsed = turnaroundSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { id, ...data } = parsed.data;

  const nameOwner = await db.turnaround.findUnique({
    where: { name: data.name },
    select: { id: true },
  });
  if (nameOwner && nameOwner.id !== id) {
    return failure("Some fields need attention.", {
      name: "Another turnaround already has this name",
    });
  }

  let savedId: string;
  if (id) {
    const existing = await db.turnaround.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return failure("This turnaround no longer exists.");
    await db.turnaround.update({ where: { id }, data });
    savedId = id;
  } else {
    const last = await db.turnaround.aggregate({ _max: { sortOrder: true } });
    const created = await db.turnaround.create({
      data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 },
      select: { id: true },
    });
    savedId = created.id;
  }

  catalogChanged();
  return { ok: true, data: { id: savedId } };
}

export async function deleteTurnaround(
  id: string,
): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string") return failure("Invalid request.");

  // Also removes the turnaround from every product that offered it.
  await db.turnaround.deleteMany({ where: { id } });

  catalogChanged();
  return { ok: true, data: null };
}
