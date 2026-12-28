"use server";

import { getCurrentAdmin } from "@/lib/dal";
import { db } from "@/lib/db";
import {
  optionGroupSchema,
  type ActionResult,
  type OptionGroupInput,
} from "@/lib/validation";
import { catalogChanged, failure, invalid, isUniqueViolation } from "./shared";

/**
 * Creates or updates an option and its list of choices. Choices keep their
 * identity across saves (products point at them), so the list is diffed:
 * known ids are updated, new rows created, missing rows deleted.
 */
export async function saveOptionGroup(
  input: OptionGroupInput,
): Promise<ActionResult<{ id: string }>> {
  await getCurrentAdmin();

  const parsed = optionGroupSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { id, name, helpText, values } = parsed.data;

  const nameOwner = await db.optionGroup.findUnique({
    where: { name },
    select: { id: true },
  });
  if (nameOwner && nameOwner.id !== id) {
    return failure("Some fields need attention.", {
      name: "Another option already has this name",
    });
  }

  let groupId: string;
  if (id) {
    const existing = await db.optionGroup.findUnique({
      where: { id },
      select: { values: { select: { id: true, label: true } } },
    });
    if (!existing) return failure("This option no longer exists.");

    const existingIds = new Set(existing.values.map((value) => value.id));
    if (values.some((value) => value.id && !existingIds.has(value.id))) {
      return failure(
        "This option changed in another window. Reload the page and try again.",
      );
    }

    const keptIds = new Set(values.map((value) => value.id).filter(Boolean));
    const removed = existing.values.filter((value) => !keptIds.has(value.id));
    if (removed.length > 0) {
      const inUse = await db.productOptionValue.findMany({
        where: { optionValueId: { in: removed.map((value) => value.id) } },
        select: { optionValueId: true },
        distinct: ["optionValueId"],
      });
      if (inUse.length > 0) {
        const usedIds = new Set(inUse.map((row) => row.optionValueId));
        const labels = removed
          .filter((value) => usedIds.has(value.id))
          .map((value) => `"${value.label}"`)
          .join(", ");
        return failure(
          `${labels} cannot be removed while products still offer it. Untick it on those products first.`,
        );
      }
    }

    try {
      await db.$transaction(async (tx) => {
        await tx.optionGroup.update({
          where: { id },
          data: { name, helpText },
        });
        await tx.optionValue.deleteMany({
          where: { id: { in: removed.map((value) => value.id) } },
        });
        // Park kept rows on temporary labels first so that swapping two
        // labels cannot trip the unique (group, label) rule mid-update.
        for (const value of values) {
          if (!value.id) continue;
          await tx.optionValue.update({
            where: { id: value.id },
            data: { label: `__moving__${value.id}` },
          });
        }
        for (const [index, value] of values.entries()) {
          if (value.id) {
            await tx.optionValue.update({
              where: { id: value.id },
              data: { label: value.label, sortOrder: index },
            });
          } else {
            await tx.optionValue.create({
              data: { groupId: id, label: value.label, sortOrder: index },
            });
          }
        }
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        return failure("Two choices have the same label.");
      }
      throw error;
    }
    groupId = id;
  } else {
    const last = await db.optionGroup.aggregate({ _max: { sortOrder: true } });
    const created = await db.optionGroup.create({
      data: {
        name,
        helpText,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
        values: {
          create: values.map((value, index) => ({
            label: value.label,
            sortOrder: index,
          })),
        },
      },
      select: { id: true },
    });
    groupId = created.id;
  }

  catalogChanged();
  return { ok: true, data: { id: groupId } };
}

export async function deleteOptionGroup(
  id: string,
): Promise<ActionResult<null>> {
  await getCurrentAdmin();
  if (typeof id !== "string") return failure("Invalid request.");

  const productCount = await db.productOption.count({
    where: { groupId: id },
  });
  if (productCount > 0) {
    return failure(
      `This option is used by ${productCount} product${productCount === 1 ? "" : "s"}. Remove it from ${productCount === 1 ? "that product" : "those products"} first.`,
    );
  }

  await db.optionGroup.deleteMany({ where: { id } });

  catalogChanged();
  return { ok: true, data: null };
}
