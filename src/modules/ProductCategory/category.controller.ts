import { RequestHandler } from 'express';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import { ProductCategoryService } from './category.service';
import httpStatus from 'http-status';

const createCategory: RequestHandler = catchAsync(async (req, res) => {
  const result = await ProductCategoryService.createCategory(
    req.body,
    req.files,
  );

  sendResponse(res, {
    success: true,
    message: 'Category created succesfully',
    statusCode: httpStatus.CREATED,
    data: result,
  });
});

const getAllCategories: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductCategoryService.getAllCategories(
    req.query,
  );

  sendResponse(res, {
    success: true,
    message: 'Categories fetched successfully',
    statusCode: httpStatus.OK,
    data: result,
    meta: meta,
  });
});

const updateCategory: RequestHandler = catchAsync(async (req, res) => {
  const result = await ProductCategoryService.updateCategory(
    req.params.id,
    req.body,
    req.files,
  );

  sendResponse(res, {
    success: !!result,
    message: result ? 'Category updated successfully' : 'Category not found',
    statusCode: result ? httpStatus.OK : httpStatus.NOT_FOUND,
    data: result,
  });
});

const deleteCategory: RequestHandler = catchAsync(async (req, res) => {
  await ProductCategoryService.deleteCategory(req.params.id);

  sendResponse(res, {
    success: true,
    message: 'category deleted successfully',
    statusCode: httpStatus.OK,
  });
});

export const ProductCategoryController = {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
};
