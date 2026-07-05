import { Request, Response, NextFunction } from "express";
import { createCategorySchema, updateCategorySchema } from "@/features/categories/categories.schema";
import { createCategory, deleteCategory, listCategories, updateCategory } from "@/features/categories/categories.service";
import { successResponse } from "@/utils/response";
import { idParamSchema } from "@/utils/validation";

export const getCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id ?? "";
    const categories = await listCategories(userId);
    res.json(successResponse(categories));
  } catch (error) {
    next(error);
  }
};

export const postCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id ?? "";
    const payload = createCategorySchema.parse(req.body);
    const category = await createCategory(userId, payload);
    res.json(successResponse(category));
  } catch (error) {
    next(error);
  }
};

export const putCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id ?? "";
    const payload = updateCategorySchema.parse(req.body);
    const { id } = idParamSchema.parse(req.params);
    const category = await updateCategory(userId, id, payload);
    res.json(successResponse(category));
  } catch (error) {
    next(error);
  }
};

export const removeCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id ?? "";
    const { id } = idParamSchema.parse(req.params);
    const category = await deleteCategory(userId, id);
    res.json(successResponse(category));
  } catch (error) {
    next(error);
  }
};
