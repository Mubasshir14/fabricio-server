/* eslint-disable @typescript-eslint/no-explicit-any */
import { StatusCodes } from 'http-status-codes';
import AppError from '../../app/errors/AppError';
import { ProductCategory } from './category.model';
import { TProductCategory } from './catrgory.interface';
import QueryBuilder from '../../app/builder/QueryBuilder';
import httpStatus from 'http-status';

const createCategory = async (
  categoryData: Partial<TProductCategory>,
  files: any,
) => {
  if (!files || !files.icon || !files.icon[0]?.path) {
    throw new AppError(StatusCodes.BAD_REQUEST, 'Category icon is required.');
  }

  const category = new ProductCategory({
    ...categoryData,
    icon: files.icon[0].path,
  });
  const result = await category.save();
  return result;
};

const getAllCategories = async (query: Record<string, unknown>) => {
  const productCategoryQuery = new QueryBuilder(ProductCategory.find(), query)
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productCategoryQuery.modelQuery.populate('parent');

  const meta = await productCategoryQuery.countTotal();
  return {
    result,
    meta,
  };
};

const updateCategory = async (
  id: string,
  categoryData: Partial<TProductCategory>,
  files: any,
) => {
  let iconImage = '';

  if (files && files.icon && files.icon[0]?.path) {
    iconImage = files.icon[0].path;
  } else if (categoryData?.icon) {
    iconImage = categoryData.icon;
  }

  if (!iconImage) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Icon not found!');
  }

  return await ProductCategory.findByIdAndUpdate(
    id,
    { ...categoryData, icon: iconImage },
    { new: true, runValidators: true },
  );
};

const deleteCategory = async (id: string) => {
  const category = await ProductCategory.findById(id);
  if (!category) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product Category not found!');
  }

  await ProductCategory.findByIdAndDelete(id);
};

export const ProductCategoryService = {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
};
