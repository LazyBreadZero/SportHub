'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { kindOf, spaceDef } from '@/lib/spaces';
import { forgeSchema, slugifyCategory, toDate, updateSchema, type ForgeInput, type UpdateInput } from '@/lib/vault';

/* Actions return a discriminated result instead of throwing: a thrown
   error inside an action would surface the framework error boundary and
   tear down the hub. The client reads `ok` and reverts optimistic state. */
export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function addItem(input: ForgeInput): Promise<ActionResult<{ id: string; categoryId: string }>> {
  const parsed = forgeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid entry' };
  }

  const { space, name, categoryName, categoryIcon, wishlist, brand, value, expiresAt, location, price, billingCycle, nextBillingAt } = parsed.data;
  const kind = kindOf(space);
  const slug = slugifyCategory(space, categoryName);

  try {
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: {
        space,
        name: categoryName,
        slug,
        icon: categoryIcon || spaceDef(space).defaultIcon,
        sortOrder: 99,
      },
    });

    const item = await prisma.item.create({
      data: {
        name,
        kind,
        status: wishlist ? 'Wishlist' : 'Active',
        value,
        categoryId: category.id,
        ...(kind === 'gear' && { gear: { create: { brand: brand || null } } }),
        ...(kind === 'document' && {
          document: { create: { expiresAt: toDate(expiresAt), location: location || null } },
        }),
        ...(kind === 'subscription' && {
          subscription: {
            create: { price, billingCycle: billingCycle ?? 'monthly', nextBillingAt: toDate(nextBillingAt) },
          },
        }),
      },
    });

    revalidatePath('/');
    return { ok: true, data: { id: item.id, categoryId: category.id } };
  } catch (error) {
    console.error('[vault] addItem failed:', error);
    return { ok: false, error: 'The vault rejected the write. Nothing was saved.' };
  }
}

export async function updateItem(id: string, patch: UpdateInput): Promise<ActionResult> {
  const parsed = updateSchema.safeParse(patch);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid update' };
  }

  const { status, flagged, notes, value, gear, document, subscription } = parsed.data;

  try {
    await prisma.item.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(flagged !== undefined && { flagged }),
        // Empty string clears the note rather than silently keeping the old one
        ...(notes !== undefined && { notes: notes || null }),
        ...(value !== undefined && { value }),
        ...(gear && {
          gear: {
            upsert: {
              create: {
                brand: gear.brand || null,
                condition: gear.condition ?? 'Good',
                storageLocation: gear.storageLocation || null,
                serviceDueAt: toDate(gear.serviceDueAt) ?? null,
              },
              update: {
                ...(gear.brand !== undefined && { brand: gear.brand || null }),
                ...(gear.condition !== undefined && { condition: gear.condition }),
                ...(gear.storageLocation !== undefined && { storageLocation: gear.storageLocation || null }),
                serviceDueAt: toDate(gear.serviceDueAt) ?? null,
              },
            },
          },
        }),
        ...(document && {
          document: {
            upsert: {
              create: {
                issuer: document.issuer || null,
                documentNumber: document.documentNumber || null,
                expiresAt: toDate(document.expiresAt) ?? null,
                location: document.location || null,
              },
              update: {
                ...(document.issuer !== undefined && { issuer: document.issuer || null }),
                ...(document.documentNumber !== undefined && { documentNumber: document.documentNumber || null }),
                ...(document.location !== undefined && { location: document.location || null }),
                expiresAt: toDate(document.expiresAt) ?? null,
              },
            },
          },
        }),
        ...(subscription && {
          subscription: {
            upsert: {
              create: {
                provider: subscription.provider || null,
                price: subscription.price ?? null,
                billingCycle: subscription.billingCycle ?? 'monthly',
                nextBillingAt: toDate(subscription.nextBillingAt) ?? null,
                autoRenews: subscription.autoRenews ?? true,
              },
              update: {
                ...(subscription.provider !== undefined && { provider: subscription.provider || null }),
                ...(subscription.price !== undefined && { price: subscription.price }),
                ...(subscription.billingCycle !== undefined && { billingCycle: subscription.billingCycle }),
                ...(subscription.autoRenews !== undefined && { autoRenews: subscription.autoRenews }),
                nextBillingAt: toDate(subscription.nextBillingAt) ?? null,
              },
            },
          },
        }),
      },
    });

    revalidatePath('/');
    return { ok: true, data: undefined };
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === 'P2025') {
      revalidatePath('/');
      return { ok: false, error: 'This entry no longer exists in the vault.' };
    }
    console.error('[vault] updateItem failed:', error);
    return { ok: false, error: 'The vault rejected the update.' };
  }
}

export async function deleteItem(id: string): Promise<ActionResult> {
  try {
    await prisma.item.delete({ where: { id } });
    revalidatePath('/');
    return { ok: true, data: undefined };
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === 'P2025') {
      revalidatePath('/');
      return { ok: false, error: 'This entry was already removed.' };
    }
    console.error('[vault] deleteItem failed:', error);
    return { ok: false, error: 'The vault refused to remove this entry.' };
  }
}
