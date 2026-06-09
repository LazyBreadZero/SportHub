'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { gearInputSchema, type GearInput } from '@/lib/vault';
import { EQUIPMENT_STATUSES, CONDITION_GRADES } from '@/lib/constants';

/* Actions return a discriminated result instead of throwing:
   a thrown error inside a form action surfaces the Next.js error
   overlay / error boundary, which would tear down the orbital scene.
   The client reads `ok` and reverts its optimistic state gracefully. */
export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function addEquipment(input: GearInput): Promise<ActionResult<{ id: string }>> {
  const parsed = gearInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid gear data' };
  }

  const { name, sport, brand, category, condition, status } = parsed.data;

  try {
    const item = await prisma.equipmentItem.create({
      data: {
        name,
        sport,
        brand: brand || null,
        category,
        condition,
        status,
        purchaseDate: new Date(),
      },
    });

    revalidatePath('/');
    return { ok: true, data: { id: item.id } };
  } catch (error) {
    console.error('[vault] addEquipment failed:', error);
    return { ok: false, error: 'The vault rejected the write. Nothing was saved.' };
  }
}

const updateSchema = z.object({
  status: z.enum(EQUIPMENT_STATUSES).optional(),
  condition: z.enum(CONDITION_GRADES).optional(),
  notes: z.string().trim().max(500, 'Keep notes under 500 characters').optional(),
});

export async function updateEquipment(id: string, formData: FormData): Promise<ActionResult> {
  const raw: Record<string, string> = {};
  for (const key of ['status', 'condition', 'notes'] as const) {
    const value = formData.get(key);
    if (typeof value === 'string') raw[key] = value;
  }

  const parsed = updateSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid update' };
  }

  const { status, condition, notes } = parsed.data;

  try {
    await prisma.equipmentItem.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(condition !== undefined && { condition }),
        // Empty string clears the note rather than silently keeping the old one
        ...(notes !== undefined && { notes: notes || null }),
      },
    });

    revalidatePath('/');
    return { ok: true, data: undefined };
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === 'P2025') {
      revalidatePath('/');
      return { ok: false, error: 'This item no longer exists in the vault.' };
    }
    console.error('[vault] updateEquipment failed:', error);
    return { ok: false, error: 'The vault rejected the update.' };
  }
}

export async function deleteEquipment(id: string): Promise<ActionResult> {
  try {
    await prisma.equipmentItem.delete({ where: { id } });
    revalidatePath('/');
    return { ok: true, data: undefined };
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === 'P2025') {
      revalidatePath('/');
      return { ok: false, error: 'This item was already removed from the vault.' };
    }
    console.error('[vault] deleteEquipment failed:', error);
    return { ok: false, error: 'The vault refused to retire this item.' };
  }
}
