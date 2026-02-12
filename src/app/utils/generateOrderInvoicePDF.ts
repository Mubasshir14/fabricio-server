/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-async-promise-executor */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import PDFDocument from 'pdfkit';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { IOrder } from '../../modules/Order/order.interface';
import Product from '../../modules/Product/product.model';

/**
 * Generates a visually appealing PDF invoice for an order with an Amber theme.
 * @param {IOrder} order - The order object to generate the invoice for.
 * @param {any} tran_id - The transaction ID associated with the order.
 * @returns {Promise<Buffer>} - The generated PDF as a Buffer.
 */
export const generateOrderInvoicePDF = async (
  order: IOrder,
  tran_id: any,
): Promise<Buffer> => {
  return new Promise<Buffer>(async (resolve, reject) => {
    const productIds = order.product.map((p: any) => p.product);

    const productsFromDB = await Product.find({
      _id: { $in: productIds },
    }).select('name offerPrice discoutAmount');

    const productMap = productsFromDB.reduce((acc: any, p: any) => {
      acc[p._id.toString()] = p;
      return acc;
    }, {});

    try {
      // --- Style Constants for Amber Theme ---
      const ACCENT_COLOR = '#3f59cd';
      const PRIMARY_TEXT_COLOR = '#333333';
      const SECONDARY_TEXT_COLOR = '#666666';
      const LINE_COLOR = '#E0E0E0';
      const FONT_NORMAL = 'Helvetica';
      const FONT_BOLD = 'Helvetica-Bold';
      const TABLE_ROW_HEIGHT = 25;

      // --- Logo Loading Logic ---
      const logoPath = path.join(process.cwd(), '/src/assets/company.png');
      let logoBuffer: Buffer;

      try {
        logoBuffer = fs.readFileSync(logoPath);
      } catch {
        const logoUrl = 'https://i.ibb.co.com/1fPGKJNL/Fab.png';
        const response = await axios.get(logoUrl, {
          responseType: 'arraybuffer',
        });
        logoBuffer = Buffer.from(response.data);
      }

      // --- PDF Document Setup ---
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];

      //@ts-ignore
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err: Error) => reject(err));

      // --------------------------------------------------------------------------------
      // ---------- Header (Logo & Company Info) ----------------------------------------
      // --------------------------------------------------------------------------------

      const logoWidth = 70;
      const logoX = 50;
      doc.image(logoBuffer, logoX, doc.y, { width: logoWidth });

      const headerY = doc.y - 45;

      // Company Info aligned right
      doc
        .fillColor(ACCENT_COLOR)
        .font(FONT_BOLD)
        .fontSize(24)
        .text('Fabricio', 50, headerY, { align: 'right' });
      doc.moveDown(0.2);
      doc
        .fillColor(SECONDARY_TEXT_COLOR)
        .font(FONT_NORMAL)
        .fontSize(10)
        .text('Level-4, 34, Awal Centre, Banani, Dhaka', { align: 'right' });
      doc.text('Email: fabricio@gmail.com | Phone: + 06 223 456 678', {
        align: 'right',
      });

      doc.moveDown(2.5);

      doc.fillColor(ACCENT_COLOR).rect(50, doc.y, 500, 30).fill();
      doc
        .fillColor('#FFFFFF')
        .font(FONT_BOLD)
        .fontSize(18)
        .text('INVOICE', 50, doc.y + 7, { align: 'center' });
      doc.moveDown(2);

      const detailY = doc.y;

      doc
        .fillColor(PRIMARY_TEXT_COLOR)
        .font(FONT_BOLD)
        .fontSize(11)
        .text('INVOICE DETAILS', 50, detailY);
      doc
        .font(FONT_NORMAL)
        .fontSize(10)
        .text(`ID: ${order._id}`, 50, detailY + 15)
        .text(`Transaction ID: ${tran_id}`, 50, detailY + 30)
        .text(
          `Date: ${(order.createdAt as Date).toLocaleDateString()}`,
          50,
          detailY + 45,
        );
      doc.moveDown(1);
      doc.font(FONT_BOLD).text('Payment Status:', 50, detailY + 60);
      doc.font(FONT_NORMAL).text(`${order.paymentStatus}`, 50, detailY + 75);

      doc
        .fillColor(PRIMARY_TEXT_COLOR)
        .font(FONT_BOLD)
        .fontSize(11)
        .text('SHIPPING TO', 300, detailY);
      doc.font(FONT_NORMAL).fontSize(10);
      // @ts-ignore
      doc.text(order.user.name, 300, detailY + 15);
      doc.text(order.district, 300, detailY + 30, { width: 250 });
      doc.text(order.upzilla, 300, detailY + 45, { width: 250 });
      doc.text(order.shippingAddress, 300, detailY + 60, { width: 250 });
      doc.text(order.contact, 300, detailY + 75, { width: 250 });

      doc.moveDown(5);

      // --------------------------------------------------------------------------------
      // ---------- Products Table ------------------------------------------------------
      // --------------------------------------------------------------------------------

      const tableTop = doc.y;
      const columnPositions = [50, 320, 420, 500];

      doc.fillColor('#F5F5F5').rect(50, tableTop, 500, TABLE_ROW_HEIGHT).fill();
      doc.fillColor(ACCENT_COLOR).font(FONT_BOLD).fontSize(12);
      doc.text('Product Name', columnPositions[0], tableTop + 7, {
        width: 250,
      });
      doc.text('Qty', columnPositions[1], tableTop + 7, { align: 'center' });
      doc.text('Unit Price', columnPositions[2], tableTop + 7, {
        align: 'center',
      });
      doc.text('Total', columnPositions[3], tableTop + 7, { align: 'right' });

      let currentY = tableTop + TABLE_ROW_HEIGHT;

      doc.font(FONT_NORMAL).fontSize(10).fillColor(PRIMARY_TEXT_COLOR);

      let calculatedSubtotal = 0;

      order.product.forEach((item: any, index: number) => {
        if (index % 2 === 1) {
          doc
            .fillColor('#FAFAFA')
            .rect(50, currentY, 500, TABLE_ROW_HEIGHT)
            .fill();
        }
        const productData = productMap[item.product.toString()];
        const productName = productData?.name || `Product ${index + 1}`;
        const unitPrice = productData?.offerPrice || 0;
        const quantity = item.quantity || 1;
        const lineTotal = unitPrice * quantity;

        calculatedSubtotal += lineTotal;

        doc
          .fillColor(PRIMARY_TEXT_COLOR)
          .font(FONT_NORMAL)
          .text(productName, columnPositions[0], currentY + 7, { width: 250 });
        doc.text(quantity.toString(), columnPositions[1], currentY + 7, {
          align: 'center',
        });
        doc.text(unitPrice.toFixed(2), columnPositions[2], currentY + 7, {
          align: 'center',
        });
        doc
          .font(FONT_BOLD)
          .text(lineTotal.toFixed(2), columnPositions[3], currentY + 7, {
            align: 'right',
          });

        currentY += TABLE_ROW_HEIGHT;
      });

      doc
        .lineWidth(1.5)
        .moveTo(50, currentY)
        .lineTo(550, currentY)
        .stroke(ACCENT_COLOR);

      // --------------------------------------------------------------------------------
      // ---------- Summary & Total Box -------------------------------------------------
      // --------------------------------------------------------------------------------

      doc.moveDown(1.5);

      const summaryX = 350;
      const summaryWidth = 200;
      let summaryY = doc.y;

      // Subtotal (before discount)
      doc.font(FONT_NORMAL).fontSize(11).fillColor(PRIMARY_TEXT_COLOR);
      doc.text('Sub Total:', summaryX, summaryY, { width: 100, align: 'left' });
      doc.text(
        `${calculatedSubtotal.toFixed(2)} /-`,
        summaryX + 100,
        summaryY,
        {
          width: 90,
          align: 'right',
        },
      );
      summaryY += 18;

      const discountAmount = order.discoutAmount || 0; // Note: typo in your model "discoutAmount"

      doc.text('Discount:', summaryX, summaryY, {
        width: 100,
        align: 'left',
      });
      doc.text(`${discountAmount.toFixed(2)} /-`, summaryX + 100, summaryY, {
        width: 90,
        align: 'right',
      });
      summaryY += 18;

      // Delivery Charge
      doc.text('Delivery Charge:', summaryX, summaryY, {
        width: 100,
        align: 'left',
      });
      doc.text(
        `${(order.deliveryCharge as number).toFixed(2)} /-`,
        summaryX + 100,
        summaryY,
        { width: 90, align: 'right' },
      );
      summaryY += 25;

      // Grand Total (use order.totalAmount as it's already calculated correctly)
      doc
        .fillColor(ACCENT_COLOR)
        .rect(summaryX, summaryY, summaryWidth, 30)
        .fill();

      doc.fillColor('#FFFFFF').font(FONT_BOLD).fontSize(14);
      doc.text('GRAND TOTAL:', summaryX + 10, summaryY + 8);
      doc.text(
        `${order.totalAmount.toFixed(2)} /-`,
        summaryX + 90,
        summaryY + 8,
        {
          width: 100,
          align: 'right',
        },
      );

      // --------------------------------------------------------------------------------
      // ---------- Footer --------------------------------------------------------------
      // --------------------------------------------------------------------------------

      doc.moveDown(6);
      doc
        .lineWidth(0.5)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke(LINE_COLOR);
      doc.moveDown(0.5);

      doc
        .fontSize(10)
        .fillColor(SECONDARY_TEXT_COLOR)
        .font(FONT_NORMAL)
        .text('Thank you for shopping! We appreciate your business.', {
          align: 'center',
        });
      doc.moveDown(0.2);
      doc
        .fontSize(10)
        .fillColor(ACCENT_COLOR)
        .font(FONT_BOLD)
        .text('Invoice generated by Fabricio - www.fabricio.com', {
          align: 'center',
        });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
