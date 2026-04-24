const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const { getQRCodeDataUrl } = require('./vcardService');

async function generateQRCode(vcardData, options = {}) {
  const {
    color = '#000000',
    backgroundColor = '#ffffff',
    width = 400,
    margin = 2,
    quality = 'H',
    filename = 'qrcode'
  } = options;

  const qrOptions = {
    type: 'png',
    width: width,
    margin: margin,
    color: {
      dark: color,
      light: backgroundColor
    },
    errorCorrectionLevel: quality
  };

  const vcardString = getQRCodeDataUrl(vcardData);
  const qrBuffer = await QRCode.toBuffer(vcardString, qrOptions);

  return {
    buffer: qrBuffer,
    vcardString: vcardString,
    filename: filename
  };
}

async function generateQRCodeSVG(vcardData, options = {}) {
  const {
    color = '#000000',
    backgroundColor = '#ffffff',
    width = 400,
    margin = 2,
    quality = 'H',
    filename = 'qrcode'
  } = options;

  const qrOptions = {
    type: 'svg',
    width: width,
    margin: margin,
    color: {
      dark: color,
      light: backgroundColor
    },
    errorCorrectionLevel: quality
  };

  const vcardString = getQRCodeDataUrl(vcardData);
  const svg = await QRCode.toString(vcardString, qrOptions);

  return {
    svg: svg,
    vcardString: vcardString,
    filename: filename
  };
}

async function generatePreviewDataUrl(vcardData) {
  const vcardString = getQRCodeDataUrl(vcardData);
  const dataUrl = await QRCode.toDataURL(vcardString, {
    width: 320,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });
  return dataUrl;
}

module.exports = {
  generateQRCode,
  generateQRCodeSVG,
  generatePreviewDataUrl
};