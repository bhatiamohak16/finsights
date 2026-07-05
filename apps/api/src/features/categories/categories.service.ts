import { Prisma } from "@prisma/client";
import { prisma } from "@finsight/db";
import { AppError } from "@/middleware/error.middleware";

export const listCategories = async (userId: string) => {
  try {
    return await prisma.category.findMany({
      where: { userId, deletedAt: null },
      orderBy: { name: "asc" }
    });
  } catch (error) {
    throw new AppError("Failed to load categories", "CATEGORY_LIST", 500);
  }
};

export const createCategory = async (userId: string, data: { name: string; icon: string; color: string }) => {
  try {
    return await prisma.category.create({
      data: {
        userId,
        name: data.name,
        icon: data.icon,
        color: data.color
      }
    });
  } catch (error) {
    throw new AppError("Failed to create category", "CATEGORY_CREATE", 500);
  }
};

export const updateCategory = async (
  userId: string,
  id: string,
  data: { name?: string; icon?: string; color?: string; monthlyBudget?: number }
) => {
  try {
    const category = await prisma.category.findFirst({ where: { id, userId, deletedAt: null } });
    if (!category) {
      throw new AppError("Category not found", "CATEGORY_NOT_FOUND", 404);
    }
    return await prisma.category.update({
      where: { id },
      data: {
        name: data.name ?? category.name,
        icon: data.icon ?? category.icon,
        color: data.color ?? category.color,
        monthlyBudget: data.monthlyBudget ? new Prisma.Decimal(data.monthlyBudget) : category.monthlyBudget
      }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to update category", "CATEGORY_UPDATE", 500);
  }
};

export const deleteCategory = async (userId: string, id: string) => {
  try {
    const category = await prisma.category.findFirst({ where: { id, userId, deletedAt: null } });
    if (!category) {
      throw new AppError("Category not found", "CATEGORY_NOT_FOUND", 404);
    }
    return await prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to delete category", "CATEGORY_DELETE", 500);
  }
};
