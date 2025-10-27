import { chromium, Browser, Page } from 'playwright';
import type { Template, PosterCopy, BrandProfile } from '@/types/database.types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export interface RenderPosterInput {
  template: Template;
  copy: PosterCopy;
  brand: BrandProfile;
  event_data: {
    datetime_start: string;
    venue_name?: string;
  };
  format: 'A4_300dpi' | 'A3_300dpi' | 'instagram_square' | 'instagram_story';
}

export interface RenderPosterOutput {
  png: Buffer;
  pdf: Buffer;
  metadata: {
    width: number;
    height: number;
    dpi: number;
  };
}

let browserInstance: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browserInstance) {
    browserInstance = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
  return browserInstance;
}

export async function closeBrowser() {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}

/**
 * Measures text dimensions and adjusts font size if needed
 */
function calculateFontSize(
  text: string,
  maxWidth: number,
  maxHeight: number,
  initialSize: number,
  minSize: number = 12
): number {
  // Simplified calculation - in production, use canvas.measureText or similar
  const avgCharWidth = initialSize * 0.6;
  const lineHeight = initialSize * 1.2;
  const charsPerLine = Math.floor(maxWidth / avgCharWidth);
  const estimatedLines = Math.ceil(text.length / charsPerLine);
  const totalHeight = estimatedLines * lineHeight;

  if (totalHeight > maxHeight) {
    const scale = maxHeight / totalHeight;
    const newSize = Math.max(minSize, initialSize * scale);
    return Math.floor(newSize);
  }

  return initialSize;
}

/**
 * Formats datetime for poster display
 */
function formatDateTime(datetime: string, venueName?: string): string {
  const date = new Date(datetime);
  const formatted = format(date, "EEEE, d 'de' MMMM · HH:mm", { locale: es });
  const capitalized = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  return venueName ? `${capitalized} · ${venueName}` : capitalized;
}

/**
 * Generates HTML for poster rendering
 */
function generatePosterHTML(input: RenderPosterInput): string {
  const { template, copy, brand, event_data } = input;
  const { canvas, zones } = template.layers_json;

  // Build zones HTML
  const zonesHTML = zones
    .map((zone) => {
      let content = '';
      let zoneStyle = `
      position: absolute;
      left: ${zone.x}px;
      top: ${zone.y}px;
      width: ${zone.w}px;
      height: ${zone.h}px;
      overflow: hidden;
    `;

      if (zone.type === 'text') {
        const style = zone.style || {};
        let textContent = '';

        // Map zone ID to copy content
        switch (zone.id) {
          case 'headline':
            textContent = copy.headline;
            break;
          case 'subtitle':
            textContent = copy.subtitle;
            break;
          case 'body':
            textContent = copy.body;
            break;
          case 'datetime':
            textContent = formatDateTime(event_data.datetime_start, event_data.venue_name);
            break;
          case 'footer':
            textContent = brand.footer_text || '';
            break;
          case 'cta':
            textContent = copy.cta;
            break;
          default:
            textContent = '';
        }

        // Calculate adjusted font size
        const initialSize = style.size || 16;
        const minSize = zone.minSize || 12;
        const adjustedSize = calculateFontSize(
          textContent,
          zone.w,
          zone.h,
          initialSize,
          minSize
        );

        const textStyle = `
        font-family: ${style.font || template.font_family || 'Inter'}, sans-serif;
        font-size: ${adjustedSize}px;
        font-weight: ${style.weight || 400};
        text-align: ${style.align || 'left'};
        color: ${style.color || brand.colors.text};
        line-height: ${style.lineHeight || 1.2};
        letter-spacing: ${style.letterSpacing || 0}px;
        text-transform: ${style.transform || 'none'};
        ${zone.maxLines ? `display: -webkit-box; -webkit-line-clamp: ${zone.maxLines}; -webkit-box-orient: vertical;` : ''}
      `;

        content = `<div style="${zoneStyle}"><p style="${textStyle}">${textContent}</p></div>`;
      } else if (zone.type === 'image') {
        const imageUrl = zone.id === 'logo' ? brand.logos.primary : null;
        if (imageUrl) {
          const imageStyle = `
          width: 100%;
          height: 100%;
          object-fit: ${zone.fit || 'contain'};
        `;
          content = `<div style="${zoneStyle}"><img src="${imageUrl}" style="${imageStyle}" /></div>`;
        }
      }

      return content;
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@400;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          width: ${canvas.w}px;
          height: ${canvas.h}px;
          background: ${canvas.bg};
          position: relative;
          font-family: ${template.font_family}, sans-serif;
        }
      </style>
    </head>
    <body>
      ${zonesHTML}
    </body>
    </html>
  `;
}

/**
 * Renders a poster to PNG and PDF
 */
export async function renderPoster(input: RenderPosterInput): Promise<RenderPosterOutput> {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    const html = generatePosterHTML(input);
    const { canvas } = input.template.layers_json;

    // Set viewport
    await page.setViewportSize({
      width: canvas.w,
      height: canvas.h,
    });

    // Load HTML
    await page.setContent(html, { waitUntil: 'networkidle' });

    // Wait for fonts to load
    await page.waitForTimeout(1000);

    // Render PNG
    const png = await page.screenshot({
      type: 'png',
      fullPage: true,
    });

    // Render PDF
    const pdf = await page.pdf({
      width: `${canvas.w}px`,
      height: `${canvas.h}px`,
      printBackground: true,
      preferCSSPageSize: true,
    });

    await page.close();

    return {
      png,
      pdf,
      metadata: {
        width: canvas.w,
        height: canvas.h,
        dpi: canvas.dpi,
      },
    };
  } catch (error) {
    await page.close();
    console.error('Error rendering poster:', error);
    throw new Error('Failed to render poster');
  }
}

/**
 * Cleanup function for graceful shutdown
 */
process.on('exit', () => {
  if (browserInstance) {
    browserInstance.close();
  }
});
