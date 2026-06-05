'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addEquipment(formData: FormData) {
  const name = formData.get('name') as string;
  const sport = formData.get('sport') as string;
  const brand = formData.get('brand') as string;
  const category = formData.get('category') as string || 'Gear';
  const condition = formData.get('condition') as string || 'New';
  const status = formData.get('status') as string || 'Ready';
  
  if (!name || !sport) {
    throw new Error('Name and Sport are required');
  }

  await prisma.equipmentItem.create({
    data: {
      name,
      sport,
      brand: brand || null,
      category,
      condition,
      status,
      purchaseDate: new Date(),
    }
  });

  revalidatePath('/');
}

export async function updateEquipment(id: string, formData: FormData) {
  const updateData: any = {};
  
  const status = formData.get('status') as string;
  const condition = formData.get('condition') as string;
  const notes = formData.get('notes') as string;

  if (status) updateData.status = status;
  if (condition) updateData.condition = condition;
  if (notes) updateData.notes = notes;

  await prisma.equipmentItem.update({
    where: { id },
    data: updateData
  });

  revalidatePath('/');
}

export async function deleteEquipment(id: string) {
  await prisma.equipmentItem.delete({
    where: { id }
  });

  revalidatePath('/');
}
