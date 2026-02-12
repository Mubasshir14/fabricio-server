/* eslint-disable @typescript-eslint/no-explicit-any */
import { StatusCodes } from 'http-status-codes';
import AppError from '../../app/errors/AppError';
import { IProduct } from './product.interface';
import Product from './product.model';
import QueryBuilder from '../../app/builder/QueryBuilder';

const createProduct = async (productData: IProduct, productImages: any) => {
  const { images } = productImages;
  if (!images || images.length === 0) {
    throw new AppError(StatusCodes.BAD_REQUEST, 'Product images are required.');
  }

  productData.images = images.map((image: any) => image.path);

  const newProduct = new Product({ ...productData });

  const result = await newProduct.save();
  return result;
};

const getAllProduct = async (query: Record<string, unknown>) => {
  const productsQuery = new QueryBuilder(Product.find(), query)
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productsQuery.modelQuery.populate('category');

  const meta = await productsQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getOnSaleProduct = async (query: Record<string, unknown>) => {
  const productsQuery = new QueryBuilder(
    Product.find({ isOnSale: true }),
    query,
  )
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productsQuery.modelQuery.populate('category');

  const meta = await productsQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getFeaturedProduct = async (query: Record<string, unknown>) => {
  const productsQuery = new QueryBuilder(
    Product.find({ isFeatured: true }),
    query,
  )
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productsQuery.modelQuery.populate('category');

  const meta = await productsQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getNotOnSaleProduct = async (query: Record<string, unknown>) => {
  const productsQuery = new QueryBuilder(
    Product.find({ isOnSale: false }),
    query,
  )
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productsQuery.modelQuery.populate('category');

  const meta = await productsQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getNotFeaturedProduct = async (query: Record<string, unknown>) => {
  const productsQuery = new QueryBuilder(
    Product.find({ isFeatured: false }),
    query,
  )
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productsQuery.modelQuery.populate('category');

  const meta = await productsQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getCategoryWisedProduct = async (
  payload: string,
  query: Record<string, unknown>,
) => {
  const productsQuery = new QueryBuilder(
    Product.find({ category: payload }),
    query,
  )
    .search(['name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await productsQuery.modelQuery.populate('category');

  const meta = await productsQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getSingleProduct = async (id: string) => {
  const product = await Product.findById(id).populate('category');
  if (!product) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Product not found');
  }

  const relatedProducts = await Product.find({
    category: product.category._id,
    _id: { $ne: id },
  })
    .limit(4)
    .select('name price offerPrice images category description gender');
  return { product, relatedProducts };
};

const updateProduct = async (
  id: string,
  payload: Partial<IProduct>,
  productImages: any,
) => {
  const { images } = productImages;

  const product = await Product.findById(id);

  if (!product) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Product Not Found');
  }

  if (images && images.length > 0) {
    payload.images = images.map((image: any) => image.path);
  }

  return await Product.findByIdAndUpdate(id, payload, { new: true });
};

const OnSlaeProductHandle = async (id: string, onsale: boolean) => {
  const product = await Product.findOne({ _id: id });

  if (!product) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Product Not Found');
  }

  return await Product.findByIdAndUpdate(
    id,
    { isOnSale: onsale },
    { new: true },
  );
};

const OnFeaturedProductHandle = async (id: string, featured: boolean) => {
  const product = await Product.findOne({ _id: id });

  if (!product) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Product Not Found');
  }

  return await Product.findByIdAndUpdate(
    id,
    { isFeatured: featured },
    { new: true },
  );
};

const deleteProduct = async (id: string) => {
  const product = await Product.findOne({ _id: id });

  if (!product) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Product Not Found');
  }

  return await Product.findByIdAndDelete(id);
};

const findLowStockProducts = async () => {
  const LOW_STOCK_THRESHOLD = 5;
  const products = await Product.find({
    'stock.colors.quantity': { $lt: LOW_STOCK_THRESHOLD },
  });

  return products;
};

export const ProductService = {
  createProduct,
  getAllProduct,
  getSingleProduct,
  updateProduct,
  OnSlaeProductHandle,
  OnFeaturedProductHandle,
  deleteProduct,
  getCategoryWisedProduct,
  getFeaturedProduct,
  getOnSaleProduct,
  getNotFeaturedProduct,
  getNotOnSaleProduct,
  findLowStockProducts
};
