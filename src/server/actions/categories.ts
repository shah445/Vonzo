"use server";

import { getCurrentAdmin } from "@/lib/dal";
import { db } from "@/lib/db";
import {
  categorySchema,
  type ActionResult,
  type CategoryInput,
} from "@/lib/validation";
import { catalogChanged, failure, invalid } from "./shared";

export async function saveCategory(
  input: CategoryInput,
): Promise<ActionResult<{ id: string }>> {
  await getCurrentAdmin();

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { id, ...data } = parsed.data;

  const slugOwner = await db.category.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (slugOwner && slugOwner.id !== id) {
    return failure("Some fields need attention.", {
      slug: "Another category already uses this slug",
    });
  }

  let savedId: string;
  if (id) {
    const existing = await db.category.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return failure("This category no longer exists.");
    await db.category.update({ where: { id }, data });
    savedId = id;
  } else {
    const last = await db.category.aggregate({ _max: { sortOrder: true } });
    const created = await db.category.create({
      data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 },
      select: { id: true },
    });
    savedId = created.id;
  }

  catalogChanged();
  return { ok: true, data: { id: savedId } };
}

export async function deleteCategory(id: string): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string") return failure("Invalid request.");

  // Products stay; they only lose their link to this category.
  await db.category.deleteMany({ where: { id } });

  catalogChanged();
  return { ok: true, data: null };
}

export async function setCategoryActive(
  id: string,
  isActive: boolean,
): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string" || typeof isActive !== "boolean") {
    return failure("Invalid request.");
  }

  await db.category.updateMany({ where: { id }, data: { isActive } });

  catalogChanged();
  return { ok: true, data: null };
}

/** Moves a category one place up or down the list. */
export async function moveCategory(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string" || (direction !== "up" && direction !== "down")) {
    return failure("Invalid request.");
  }

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true },
  });
  const from = categories.findIndex((category) => category.id === id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= categories.length) {
    return { ok: true, data: null };
  }

  [categories[from], categories[to]] = [categories[to], categories[from]];
  await db.$transaction(
    categories.map((category, index) =>
      db.category.update({
        where: { id: category.id },
        data: { sortOrder: index },
      }),
    ),
  );

  catalogChanged();
  return { ok: true, data: null };
}
