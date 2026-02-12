import { RequestHandler } from 'express';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import { StatusCodes } from 'http-status-codes';
import { ProductService } from './product.service';
import { sendLowStockEmail } from '../../app/utils/sendLowStockEmail';
import config from '../../app/config';

const createProduct: RequestHandler = catchAsync(async (req, res) => {
  const result = await ProductService.createProduct(req.body, req.files);
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: 'Product created successfully',
    data: result,
  });
});

const getAllProduct: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductService.getAllProduct(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const getOnSaleProduct: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductService.getOnSaleProduct(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const getFeaturedProduct: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductService.getFeaturedProduct(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const getNotOnSaleProduct: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductService.getNotOnSaleProduct(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const getNotFeaturedProduct: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductService.getNotFeaturedProduct(
    req.query,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const getCategoryWisedProduct: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await ProductService.getCategoryWisedProduct(
    req.params.id,
    req.query,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const getSingleProduct: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await ProductService.getSingleProduct(id);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product retrieved successfully',
    data: result,
  });
});

const updateProduct: RequestHandler = catchAsync(async (req, res) => {
  const {
    body: payload,
    params: { id },
  } = req;

  const result = await ProductService.updateProduct(id, payload, req.files);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product updated successfully',
    data: result,
  });
});

const OnSaleProductHandle: RequestHandler = catchAsync(async (req, res) => {
  const {
    body: { onsale },
    params: { id },
  } = req;
  const result = await ProductService.OnSlaeProductHandle(id, onsale);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product is updated successfully',
    data: result,
  });
});

const OnFeaturedProductHandle: RequestHandler = catchAsync(async (req, res) => {
  const {
    body: { featured },
    params: { id },
  } = req;

  const result = await ProductService.OnFeaturedProductHandle(id, featured);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product is updated successfully',
    data: result,
  });
});

const deleteProduct: RequestHandler = catchAsync(async (req, res) => {
  const {
    params: { id },
  } = req;

  const result = await ProductService.deleteProduct(id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Product deleted successfully',
    data: result,
  });
});

const findLowStockProducts: RequestHandler = catchAsync(async (req, res) => {
  const result = await ProductService.findLowStockProducts();
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Low stock products fetched successfully',
    data: result,
  });
});


const triggerLowStockCheck: RequestHandler = catchAsync(async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'] || req.headers['X-Api-Key'];
    
    if (!config.cron_api_key) {
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Server configuration error: CRON_API_KEY not set',
      });
    }
    
    if (!apiKey) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized: No API key provided',
      });
    }
    
    if (apiKey !== config.cron_api_key) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized: Invalid API key',
      });
    }


    const lowStockProducts = await ProductService.findLowStockProducts();

    if (lowStockProducts.length === 0) {
      console.log('No low stock products, returning success');
      return sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'No low stock products found',
        data: { 
          productsChecked: 0, 
          emailSent: false,
          timestamp: new Date().toISOString()
        },
      });
    }


    await sendLowStockEmail(config.admin_email as string, lowStockProducts);
    
    return sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: `Low stock alert sent for ${lowStockProducts.length} product(s)`,
      data: {
        productsChecked: lowStockProducts.length,
        emailSent: true,
        timestamp: new Date().toISOString(),
        products: lowStockProducts.map(p => ({
          id: p._id,
          name: p.name
        }))
      },
    });
    
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});


export const ProductController = {
  createProduct,
  getAllProduct,
  getSingleProduct,
  updateProduct,
  OnSaleProductHandle,
  OnFeaturedProductHandle,
  deleteProduct,
  getCategoryWisedProduct,
  getFeaturedProduct,
  getOnSaleProduct,
  getNotOnSaleProduct,
  getNotFeaturedProduct,
  findLowStockProducts,
  triggerLowStockCheck
};
