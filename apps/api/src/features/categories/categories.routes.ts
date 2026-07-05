import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware";
import { getCategories, postCategory, putCategory, removeCategory } from "@/features/categories/categories.controller";

export const categoriesRouter = Router();

categoriesRouter.use(requireAuth);
categoriesRouter.get("/", getCategories);
categoriesRouter.post("/", postCategory);
categoriesRouter.put("/:id", putCategory);
categoriesRouter.delete("/:id", removeCategory);
