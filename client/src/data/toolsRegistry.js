export const TOOL_CATEGORIES = [
  {
    id: 'image',
    slug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Images',
    description:
      'Compress, resize, crop, convert, rotate, watermark, and inspect images locally in your browser or with Sharp.',
    accent: 'text-indigo-600 dark:text-indigo-400',
    badgeBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  {
    id: 'pdf',
    slug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF',
    description:
      'Merge, split, reorder, rotate, extract, watermark, and convert PDF documents privately with pdf-lib and pdfjs-dist.',
    accent: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
  {
    id: 'qr',
    slug: 'qr-tools',
    name: 'QR Code Tools',
    shortName: 'QR Codes',
    description:
      'Generate customizable PNG and SVG QR codes for URLs, Wi-Fi, WhatsApp, vCards, email, and phone numbers.',
    accent: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  {
    id: 'developer',
    slug: 'developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer',
    description:
      'Format JSON, test regex, encode Base64/URLs, minify HTML/CSS/JS, generate UUIDs and passwords, and diff text offline.',
    accent: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
];

function makeTool({ slug, name, category, shortDesc, description, steps, faqs, icon = 'Wrench' }) {
  return {
    slug,
    name,
    category,
    shortDesc,
    description,
    steps,
    faqs,
    icon,
    seoTitle: `${name} — Free Online Tool`,
    seoDescription: `${shortDesc} Fast, private local processing with UtilityHub.`,
  };
}

export const TOOLS = [
  // ================= IMAGE TOOLS (12) =================
  makeTool({
    slug: 'image-compressor',
    name: 'Image Compressor',
    category: 'image',
    icon: 'Minimize2',
    shortDesc: 'Reduce JPG, PNG, and WebP file sizes with live quality control and before/after preview.',
    description:
      'Compress large photos for faster websites, email attachments, and forms. Adjust output quality interactively and compare file sizes side by side using browser Canvas or optional Sharp server processing.',
    steps: [
      'Drop or select a JPG, PNG, or WebP image (up to 20 MB).',
      'Adjust the quality slider and optionally choose WebP or JPEG output.',
      'Compare the before and after preview and file size reduction, then click Download.',
    ],
    faqs: [
      {
        q: 'Does Image Compressor upload my photo to a third-party server?',
        a: 'No. In the default Browser mode, compression runs locally inside your browser using HTML5 Canvas. You can also opt into UtilityHub Server (Sharp) mode if you prefer.',
      },
      {
        q: 'Which format gives the smallest file size?',
        a: 'WebP typically produces the smallest file size at equivalent visual quality, followed by JPEG for photographs.',
      },
    ],
  }),
  makeTool({
    slug: 'image-resizer',
    name: 'Image Resizer',
    category: 'image',
    icon: 'Maximize2',
    shortDesc: 'Resize images to exact pixel dimensions while optionally locking aspect ratio.',
    description:
      'Scale images to exact width and height targets for social media, thumbnails, or print templates. Enable aspect-ratio lock to avoid distortion.',
    steps: [
      'Upload an image from your device.',
      'Enter your target width or height in pixels and toggle Maintain Aspect Ratio as needed.',
      'Click Process Image to preview the resized result and download it.',
    ],
    faqs: [
      {
        q: 'Will resizing stretch my photo?',
        a: 'Keep Maintain Aspect Ratio checked to automatically calculate the matching dimension without stretching.',
      },
      {
        q: 'Can I enlarge a small image?',
        a: 'Yes, you can enter larger pixel values, though upscaling beyond the original resolution may soften fine details.',
      },
    ],
  }),
  makeTool({
    slug: 'image-cropper',
    name: 'Image Cropper',
    category: 'image',
    icon: 'Crop',
    shortDesc: 'Crop images cleanly by custom coordinates, width, height, or aspect presets.',
    description:
      'Trim unwanted borders or frame a subject accurately using pixel crop controls or 1:1, 16:9, and 4:3 presets.',
    steps: [
      'Upload the image you want to crop.',
      'Select an aspect preset or enter exact X, Y, Width, and Height crop values.',
      'Apply the crop, inspect the preview, and download your cropped image.',
    ],
    faqs: [
      {
        q: 'Does cropping change the original file on my computer?',
        a: 'No. UtilityHub generates a new cropped copy for you to download while leaving your original file untouched.',
      },
    ],
  }),
  makeTool({
    slug: 'jpg-to-png',
    name: 'JPG to PNG Converter',
    category: 'image',
    icon: 'ArrowRightLeft',
    shortDesc: 'Convert JPEG/JPG photographs into lossless PNG images instantly.',
    description:
      'Turn any JPG or JPEG photo into a crisp PNG file suitable for editing, graphics workflows, and platforms requiring PNG uploads.',
    steps: [
      'Select or drop your JPG/JPEG image.',
      'Click Convert to PNG to generate the output.',
      'Preview the output size and download your .png file.',
    ],
    faqs: [
      {
        q: 'Why is the converted PNG larger than the original JPG?',
        a: 'PNG uses lossless compression, whereas JPG uses lossy compression. Converting JPG to PNG preserves every pixel without adding new JPEG artifacts.',
      },
    ],
  }),
  makeTool({
    slug: 'png-to-jpg',
    name: 'PNG to JPG Converter',
    category: 'image',
    icon: 'ArrowRightLeft',
    shortDesc: 'Convert PNG images to smaller JPG files with customizable background fill and quality.',
    description:
      'Convert heavy PNG screenshots or graphics into lightweight JPG images. Transparent areas are filled cleanly with your chosen background color.',
    steps: [
      'Upload your PNG image.',
      'Choose the JPEG quality slider and background fill color for transparent areas.',
      'Click Convert to JPG and download the resulting file.',
    ],
    faqs: [
      {
        q: 'What happens to transparency when converting PNG to JPG?',
        a: 'JPEG does not support transparency, so UtilityHub fills transparent regions with your selected solid background color (white by default).',
      },
    ],
  }),
  makeTool({
    slug: 'image-to-webp',
    name: 'Image to WebP Converter',
    category: 'image',
    icon: 'FileImage',
    shortDesc: 'Convert JPG or PNG files to modern WebP format for faster web page loads.',
    description:
      'Generate lightweight WebP assets with adjustable quality directly in your browser or via Sharp on the server.',
    steps: [
      'Upload a JPG, PNG, or GIF image.',
      'Adjust the WebP quality slider to balance clarity and file size.',
      'Click Convert to WebP and download your optimized asset.',
    ],
    faqs: [
      {
        q: 'Are WebP images supported by modern browsers?',
        a: 'Yes. Chrome, Edge, Firefox, and Safari all support WebP natively.',
      },
    ],
  }),
  makeTool({
    slug: 'webp-to-png',
    name: 'WebP to PNG Converter',
    category: 'image',
    icon: 'FileImage',
    shortDesc: 'Convert WebP images back to universally compatible PNG format.',
    description:
      'Decode WebP images into standard PNG files while preserving transparency for desktop editors, office documents, and legacy apps.',
    steps: [
      'Drop or choose a .webp image.',
      'Click Convert to PNG.',
      'Download the converted PNG file immediately.',
    ],
    faqs: [
      {
        q: 'Does WebP to PNG preserve transparency?',
        a: 'Yes. Alpha transparency in the source WebP is preserved in the output PNG.',
      },
    ],
  }),
  makeTool({
    slug: 'image-rotator',
    name: 'Image Rotator',
    category: 'image',
    icon: 'RotateCw',
    shortDesc: 'Rotate images by 90°, 180°, 270°, custom angles, or flip horizontally/vertically.',
    description:
      'Fix sideways phone photos or mirror graphics with instant rotation and flip controls.',
    steps: [
      'Upload your image.',
      'Select a 90° step, enter a custom angle, or toggle horizontal/vertical flip.',
      'Apply and download the oriented image.',
    ],
    faqs: [
      {
        q: 'Can I flip an image horizontally without rotating it?',
        a: 'Yes. Leave the angle at 0° and toggle Flip Horizontal or Flip Vertical.',
      },
    ],
  }),
  makeTool({
    slug: 'image-watermark',
    name: 'Image Watermark Tool',
    category: 'image',
    icon: 'Stamp',
    shortDesc: 'Add custom text watermarks with position, font size, color, and opacity controls.',
    description:
      'Protect portfolio proofs, product photos, and drafts by stamping a customizable text watermark locally in your browser.',
    steps: [
      'Upload the image you want to watermark.',
      'Enter your watermark text and customize position, color, size, and opacity.',
      'Click Apply Watermark and download the protected image.',
    ],
    faqs: [
      {
        q: 'Can I place a diagonal watermark in the center?',
        a: 'Yes. Choose the Center (Diagonal) position option for a classic centered proof watermark.',
      },
    ],
  }),
  makeTool({
    slug: 'passport-photo-maker',
    name: 'Passport Photo Maker',
    category: 'image',
    icon: 'UserSquare2',
    shortDesc: 'Format portraits into standard US (2×2 in), UK/EU/India (35×45 mm), or custom passport sizes.',
    description:
      'Center-crop portraits cleanly to standard 300 DPI passport and visa dimensions with a solid background color.',
    steps: [
      'Upload a well-lit front-facing portrait.',
      'Pick a standard passport size preset (e.g., 2×2 inch or 35×45 mm at 300 DPI).',
      'Generate and download your print-ready JPEG.',
    ],
    faqs: [
      {
        q: 'What resolution are the passport presets generated at?',
        a: 'Presets are generated at 300 DPI (for example, 600×600 px for 2×2 inches and 413×531 px for 35×45 mm).',
      },
    ],
  }),
  makeTool({
    slug: 'image-background-color-changer',
    name: 'Image Background Color Changer',
    category: 'image',
    icon: 'PaintBucket',
    shortDesc: 'Replace uniform solid or transparent image backgrounds using edge-connected color matching.',
    description:
      'Swap solid-color or transparent backgrounds around a subject using adjustable color tolerance and edge flood-fill. Note: This uses deterministic color-tolerance replacement, not AI segmentation, so it works best on clean, uniform or transparent backgrounds.',
    steps: [
      'Upload an image with a transparent or uniform solid background.',
      'Choose whether to sample the corner color or pick a target background color, set the new background color, and tune tolerance.',
      'Click Apply Background Color to preview and download.',
    ],
    faqs: [
      {
        q: 'Is this AI background removal?',
        a: 'No. UtilityHub transparently uses local edge-connected color-tolerance replacement rather than external AI APIs. It works cleanly on transparent PNGs and photos with even studio/solid backgrounds.',
      },
    ],
  }),
  makeTool({
    slug: 'image-metadata-viewer',
    name: 'Image Metadata Viewer',
    category: 'image',
    icon: 'Info',
    shortDesc: 'Inspect image dimensions, megapixels, aspect ratio, MIME type, EXIF presence, and Sharp metadata.',
    description:
      'Quickly audit technical properties of any image file locally in your browser, with optional deeper Sharp inspection on the backend.',
    steps: [
      'Drop or select any image file.',
      'Review instant client-side dimensions, aspect ratio, megapixels, and EXIF marker details.',
      'Optionally run Server Deep Inspect (Sharp) to view color space, bit depth, channels, and ICC profile presence.',
    ],
    faqs: [
      {
        q: 'Does viewing metadata modify my image?',
        a: 'No. Metadata inspection is strictly read-only.',
      },
    ],
  }),

  // ================= PDF TOOLS (12) =================
  makeTool({
    slug: 'merge-pdf',
    name: 'Merge PDF',
    category: 'pdf',
    icon: 'Files',
    shortDesc: 'Combine multiple PDF documents into one ordered PDF file locally.',
    description:
      'Select two or more PDF files, adjust their order, and merge them into a single clean PDF document using pdf-lib.',
    steps: [
      'Select or drop two or more PDF files.',
      'Reorder or remove files in the queue if needed.',
      'Click Merge PDFs and download the combined document.',
    ],
    faqs: [
      {
        q: 'Is there a limit on how many PDFs I can merge?',
        a: 'Client-side merging works directly in your browser memory; up to 20 files at a time is recommended for smooth performance.',
      },
    ],
  }),
  makeTool({
    slug: 'split-pdf',
    name: 'Split PDF',
    category: 'pdf',
    icon: 'Scissors',
    shortDesc: 'Split every page of a PDF into separate PDF files bundled in a single ZIP download.',
    description:
      'Break a multi-page PDF into individual single-page PDFs packaged neatly with JSZip.',
    steps: [
      'Upload a multi-page PDF document.',
      'Click Split All Pages.',
      'Download the ZIP archive containing every page as its own PDF.',
    ],
    faqs: [
      {
        q: 'How are the split pages delivered?',
        a: 'All individual pages are bundled into a single .zip archive (page-1.pdf, page-2.pdf, etc.) so your browser does not trigger dozens of pop-ups.',
      },
    ],
  }),
  makeTool({
    slug: 'compress-pdf',
    name: 'Compress PDF',
    category: 'pdf',
    icon: 'FileDown',
    shortDesc: 'Rewrite and structurally optimize PDF object streams to trim overhead.',
    description:
      'Rebuilds your PDF using pdf-lib with compressed object streams enabled. Note: This performs structural optimization rather than lossy image recompression, so size reduction depends on how the original PDF was structured.',
    steps: [
      'Upload the PDF file you want to optimize.',
      'Click Optimize PDF Structure.',
      'Compare original vs. optimized file size and download the result.',
    ],
    faqs: [
      {
        q: 'Why did my already-compressed scanned PDF only shrink slightly?',
        a: 'pdf-lib optimizes PDF internal object streams and metadata structure without re-encoding embedded raster images. Documents with uncompressed object tables see the largest savings.',
      },
    ],
  }),
  makeTool({
    slug: 'rotate-pdf',
    name: 'Rotate PDF Pages',
    category: 'pdf',
    icon: 'RotateCw',
    shortDesc: 'Rotate all or specific PDF pages by 90°, 180°, or 270°.',
    description:
      'Fix upside-down or sideways scanned pages across an entire PDF or specific page ranges.',
    steps: [
      'Upload your PDF file.',
      'Choose the rotation angle (90°, 180°, or 270°) and optionally enter specific page numbers (e.g., 1, 3-5).',
      'Click Rotate PDF and download the updated document.',
    ],
    faqs: [
      {
        q: 'Can I rotate only one page instead of the whole document?',
        a: 'Yes. Enter the page number or range (for example, 2 or 2,4-6) in the Pages field.',
      },
    ],
  }),
  makeTool({
    slug: 'delete-pdf-pages',
    name: 'Delete PDF Pages',
    category: 'pdf',
    icon: 'Trash2',
    shortDesc: 'Remove unwanted pages from a PDF by page numbers or ranges.',
    description:
      'Clean up blank or unneeded pages from reports, invoices, and scans without desktop software.',
    steps: [
      'Upload your PDF document.',
      'Enter the pages to remove (for example: 2, 5-7).',
      'Click Delete Pages and download the trimmed PDF.',
    ],
    faqs: [
      {
        q: 'Are page numbers 1-based?',
        a: 'Yes. Page 1 refers to the first page of your PDF.',
      },
    ],
  }),
  makeTool({
    slug: 'extract-pdf-pages',
    name: 'Extract PDF Pages',
    category: 'pdf',
    icon: 'FileOutput',
    shortDesc: 'Save selected pages or ranges from a PDF into a brand-new PDF document.',
    description:
      'Pull out specific chapters, receipts, or signatures from a larger PDF into a standalone file.',
    steps: [
      'Upload your source PDF.',
      'Enter the page numbers or ranges you want to keep (e.g., 1-3, 8).',
      'Click Extract Pages and download the new PDF.',
    ],
    faqs: [
      {
        q: 'Does extracting pages alter my original PDF?',
        a: 'No. A brand-new PDF containing only your selected pages is created for download.',
      },
    ],
  }),
  makeTool({
    slug: 'images-to-pdf',
    name: 'Images to PDF',
    category: 'pdf',
    icon: 'Images',
    shortDesc: 'Convert one or more JPG, PNG, or WebP images into a multi-page PDF.',
    description:
      'Turn scanned receipts, photos, or slide images into a single clean PDF where each page matches its image dimensions.',
    steps: [
      'Select or drop one or more images (JPG, PNG, or WebP).',
      'Review the image order.',
      'Click Create PDF and download your document.',
    ],
    faqs: [
      {
        q: 'Can I mix JPG, PNG, and WebP files in the same PDF?',
        a: 'Yes. UtilityHub embeds JPG and PNG directly and converts WebP frames cleanly in your browser before embedding.',
      },
    ],
  }),
  makeTool({
    slug: 'pdf-to-images',
    name: 'PDF to Images',
    category: 'pdf',
    icon: 'ImageDown',
    shortDesc: 'Render PDF pages into PNG or JPG images using pdfjs-dist and download as a ZIP.',
    description:
      'Convert every page of a PDF document into crisp PNG or JPEG images locally in your browser with instant previews and ZIP export.',
    steps: [
      'Upload your PDF file.',
      'Select PNG or JPG format and render scale.',
      'Click Render Pages and download the ZIP archive of images.',
    ],
    faqs: [
      {
        q: 'What scale should I use for high-resolution slides?',
        a: 'A scale of 1.5× to 2.0× produces sharp images suitable for presentations and web use.',
      },
    ],
  }),
  makeTool({
    slug: 'add-pdf-watermark',
    name: 'Add PDF Watermark',
    category: 'pdf',
    icon: 'Stamp',
    shortDesc: 'Stamp diagonal text watermarks onto every page of a PDF document.',
    description:
      'Mark contracts, drafts, and handouts with customizable text, font size, and opacity using pdf-lib.',
    steps: [
      'Upload a PDF file.',
      'Enter watermark text (e.g., DRAFT or CONFIDENTIAL) and adjust opacity and font size.',
      'Click Add Watermark and download the stamped PDF.',
    ],
    faqs: [
      {
        q: 'Is the watermark applied to every page?',
        a: 'Yes, the diagonal text watermark is centered and applied consistently across all pages.',
      },
    ],
  }),
  makeTool({
    slug: 'pdf-page-counter',
    name: 'PDF Page Counter',
    category: 'pdf',
    icon: 'Hash',
    shortDesc: 'Instantly inspect PDF page count, file size, title, author, and preview page 1.',
    description:
      'Check exact page counts and document metadata for any PDF without opening a heavy desktop viewer.',
    steps: [
      'Drop or choose a PDF file.',
      'View the page count, file size, document metadata, and first-page thumbnail immediately.',
    ],
    faqs: [
      {
        q: 'Is the PDF uploaded to count pages?',
        a: 'No. Page counting and metadata inspection happen locally in your browser.',
      },
    ],
  }),
  makeTool({
    slug: 'rearrange-pdf-pages',
    name: 'Rearrange PDF Pages',
    category: 'pdf',
    icon: 'ArrowUpDown',
    shortDesc: 'Reorder PDF pages into any custom sequence (e.g., 3, 1, 2, 4).',
    description:
      'Fix out-of-order scans or reorganize slide decks by specifying the exact page order you need.',
    steps: [
      'Upload your PDF document to see the total page count.',
      'Enter the desired comma-separated page sequence (for example: 3, 1, 2).',
      'Click Rearrange PDF and download the reordered file.',
    ],
    faqs: [
      {
        q: 'Can I duplicate or omit pages while rearranging?',
        a: 'Yes. The output PDF strictly follows the sequence you enter, so you can reorder, repeat, or omit pages.',
      },
    ],
  }),
  makeTool({
    slug: 'protect-pdf',
    name: 'Protect PDF with Password',
    category: 'pdf',
    icon: 'Lock',
    shortDesc: 'Library compatibility notice for safe PDF encryption with pdf-lib.',
    description:
      'UtilityHub uses standard pdf-lib without external paid APIs or native system binaries. Because pdf-lib does not natively implement AES/RC4 PDF encryption, this page transparently explains the limitation and safe local alternatives rather than producing an unencrypted file under a false claim.',
    steps: [
      'Review the technical compatibility note regarding pdf-lib encryption support.',
      'For strong AES-256 PDF password protection locally on Windows, use qpdf or LibreOffice as outlined below.',
    ],
    faqs: [
      {
        q: 'Why does UtilityHub not fake PDF password protection?',
        a: 'Standard pdf-lib does not natively write encrypted PDF streams. Rather than misleading users with unprotected output or relying on unmaintained forks, UtilityHub states this limitation clearly.',
      },
    ],
  }),

  // ================= QR CODE TOOLS (11) =================
  makeTool({
    slug: 'url-qr-generator',
    name: 'URL QR Generator',
    category: 'qr',
    icon: 'Link2',
    shortDesc: 'Create scannable QR codes for websites, landing pages, and links.',
    description:
      'Turn any web URL into a crisp, high-contrast QR code with custom colors, size, and error correction.',
    steps: [
      'Paste your full URL (including https://).',
      'Customize colors, pixel size, and error correction level.',
      'Download as PNG or scalable SVG.',
    ],
    faqs: [
      {
        q: 'Do UtilityHub QR codes expire?',
        a: 'Never. These are static QR codes encoding your URL directly, with no redirect tracking or expiration.',
      },
    ],
  }),
  makeTool({
    slug: 'text-qr-generator',
    name: 'Text QR Generator',
    category: 'qr',
    icon: 'Type',
    shortDesc: 'Encode plain text notes, serial numbers, or instructions into a QR code.',
    description:
      'Generate static plain-text QR codes that any smartphone camera can read offline without internet access.',
    steps: [
      'Type or paste your text message.',
      'Adjust size, margin, and colors.',
      'Download your QR code as PNG or SVG.',
    ],
    faqs: [
      {
        q: 'How much text fits in a QR code?',
        a: 'Shorter text (under 300 characters) scans fastest and stays clean even when printed small.',
      },
    ],
  }),
  makeTool({
    slug: 'wifi-qr-generator',
    name: 'Wi-Fi QR Generator',
    category: 'qr',
    icon: 'Wifi',
    shortDesc: 'Let guests join your Wi-Fi network with a single camera scan.',
    description:
      'Build standard WIFI: QR codes supporting WPA/WPA2, WEP, or open networks—generated 100% locally so your Wi-Fi password never leaves your device.',
    steps: [
      'Enter your Wi-Fi network name (SSID), password, and security type.',
      'Customize appearance if desired.',
      'Download and print the QR code for guests.',
    ],
    faqs: [
      {
        q: 'Is my Wi-Fi password sent to a server?',
        a: 'No. The QR code is rendered entirely inside your browser.',
      },
    ],
  }),
  makeTool({
    slug: 'whatsapp-qr-generator',
    name: 'WhatsApp QR Generator',
    category: 'qr',
    icon: 'MessageCircle',
    shortDesc: 'Generate click-to-chat WhatsApp QR codes with a pre-filled greeting message.',
    description:
      'Create wa.me QR codes for business cards, storefronts, and support desks so customers can start a WhatsApp chat instantly.',
    steps: [
      'Enter the WhatsApp phone number with country code (digits only, e.g., 919876543210).',
      'Optionally add a pre-filled message.',
      'Download the PNG or SVG QR code.',
    ],
    faqs: [
      {
        q: 'Should I include the + sign or spaces in the phone number?',
        a: 'UtilityHub strips spaces and symbols automatically, leaving just the international digits required by wa.me links.',
      },
    ],
  }),
  makeTool({
    slug: 'email-qr-generator',
    name: 'Email QR Generator',
    category: 'qr',
    icon: 'Mail',
    shortDesc: 'Create mailto: QR codes with recipient, subject line, and body pre-filled.',
    description:
      'Make feedback, support inquiries, and RSVP emails effortless to send from printed flyers or slides.',
    steps: [
      'Enter the recipient email address, optional subject, and message body.',
      'Preview the live QR code.',
      'Download as PNG or SVG.',
    ],
    faqs: [
      {
        q: 'Which mail apps work with Email QR codes?',
        a: 'Scanning opens the default mail client on iOS, Android, Windows, or macOS.',
      },
    ],
  }),
  makeTool({
    slug: 'phone-qr-generator',
    name: 'Phone Number QR Generator',
    category: 'qr',
    icon: 'Phone',
    shortDesc: 'Generate tel: QR codes that open the phone dialer when scanned.',
    description:
      'Ideal for business cards, signage, and customer support posters where callers need one-tap dialing.',
    steps: [
      'Enter the phone number including country code if needed.',
      'Customize size and colors.',
      'Download your QR code as PNG or SVG.',
    ],
    faqs: [
      {
        q: 'Will scanning immediately place the call?',
        a: 'No—smartphones show a confirmation prompt before dialing the number.',
      },
    ],
  }),
  makeTool({
    slug: 'vcard-qr-generator',
    name: 'Contact / vCard QR Generator',
    category: 'qr',
    icon: 'Contact',
    shortDesc: 'Encode full vCard 3.0 contact cards (name, company, phone, email, website).',
    description:
      'Share digital business cards that save directly into a recipient’s phone contacts without requiring an app.',
    steps: [
      'Fill in first name, last name, organization, phone, email, and website.',
      'Preview the live vCard QR code.',
      'Download as high-resolution PNG or print-ready SVG.',
    ],
    faqs: [
      {
        q: 'Which vCard version is generated?',
        a: 'UtilityHub generates standard vCard 3.0 payloads compatible with both iOS and Android Contacts.',
      },
    ],
  }),
  makeTool({
    slug: 'custom-qr-design',
    name: 'Custom QR Design',
    category: 'qr',
    icon: 'Sparkles',
    shortDesc: 'Design QR codes with custom size, quiet-zone margin, colors, and error correction.',
    description:
      'Fine-tune every technical parameter of your QR code—from quiet-zone padding and resolution up to 1200 px to high error correction (Level H).',
    steps: [
      'Enter any link or text payload.',
      'Adjust foreground/background colors, size, quiet-zone margin, and error correction level.',
      'Export as crisp PNG or vector SVG.',
    ],
    faqs: [
      {
        q: 'When should I pick Error Correction Level H?',
        a: 'Choose Level H (30% recovery) for outdoor posters or surfaces that may get scuffed.',
      },
    ],
  }),
  makeTool({
    slug: 'qr-color-customization',
    name: 'QR Color Customization',
    category: 'qr',
    icon: 'Palette',
    shortDesc: 'Style QR codes with brand foreground and background colors while keeping high contrast.',
    description:
      'Match your brand palette with curated color presets or custom HEX pickers and instant scannability guidance.',
    steps: [
      'Enter your target URL or text.',
      'Pick foreground and background colors (keep foreground darker than background for reliable scanning).',
      'Download your styled QR code.',
    ],
    faqs: [
      {
        q: 'Why do inverted light-on-dark QR codes sometimes fail to scan?',
        a: 'Some older scanners expect dark modules on a light background. Keeping high contrast with a darker foreground ensures universal compatibility.',
      },
    ],
  }),
  makeTool({
    slug: 'qr-png-download',
    name: 'QR Code PNG Download',
    category: 'qr',
    icon: 'Download',
    shortDesc: 'Generate and export high-resolution raster PNG QR codes up to 1200×1200 px.',
    description:
      'Quickly create ready-to-paste PNG QR codes for presentations, social posts, emails, and websites.',
    steps: [
      'Enter your URL or text.',
      'Select your desired pixel width (up to 1200 px).',
      'Click Download PNG.',
    ],
    faqs: [
      {
        q: 'What resolution is best for printing PNG QR codes?',
        a: 'Choose 800 px or 1024 px for flyers, or use SVG for infinite print scaling.',
      },
    ],
  }),
  makeTool({
    slug: 'qr-svg-download',
    name: 'QR Code SVG Download',
    category: 'qr',
    icon: 'FileCode2',
    shortDesc: 'Export resolution-independent vector SVG QR codes for print and design tools.',
    description:
      'Create clean SVG vector QR codes that scale smoothly to billboards, packaging, and Figma/Illustrator layouts.',
    steps: [
      'Enter your URL or text.',
      'Customize colors and error correction level.',
      'Click Download SVG to save the vector file.',
    ],
    faqs: [
      {
        q: 'Can I open the downloaded SVG in Figma or Illustrator?',
        a: 'Yes. The exported SVG uses clean vector paths ready for any design tool.',
      },
    ],
  }),

  // ================= DEVELOPER TOOLS (18) =================
  makeTool({
    slug: 'json-formatter',
    name: 'JSON Formatter',
    category: 'developer',
    icon: 'Braces',
    shortDesc: 'Beautify and indent raw JSON payloads with 2-space or 4-space formatting.',
    description:
      'Format compact API responses and config files into readable, properly indented JSON locally in your browser.',
    steps: [
      'Paste raw or minified JSON into the editor.',
      'Select 2-space or 4-space indentation and click Format JSON.',
      'Copy or download the formatted result.',
    ],
    faqs: [
      {
        q: 'Does JSON Formatter send sensitive API payloads over the network?',
        a: 'Never. All parsing and formatting execute strictly inside your browser.',
      },
    ],
  }),
  makeTool({
    slug: 'json-validator',
    name: 'JSON Validator',
    category: 'developer',
    icon: 'CheckCircle2',
    shortDesc: 'Validate JSON syntax instantly and pinpoint exact parse errors.',
    description:
      'Check configuration files and API payloads for trailing commas, missing quotes, or invalid syntax before deploying.',
    steps: [
      'Paste your JSON string into the input area.',
      'Click Validate JSON to inspect validity and detailed error messages.',
    ],
    faqs: [
      {
        q: 'Are comments or trailing commas valid in strict JSON?',
        a: 'No. Standard JSON (RFC 8259) does not permit comments or trailing commas.',
      },
    ],
  }),
  makeTool({
    slug: 'json-minifier',
    name: 'JSON Minifier',
    category: 'developer',
    icon: 'Minimize2',
    shortDesc: 'Strip all whitespace and line breaks from JSON for compact storage and transfer.',
    description:
      'Compress formatted JSON into a single compact line and see exact byte savings.',
    steps: [
      'Paste formatted JSON into the input panel.',
      'Click Minify JSON and copy the compact output.',
    ],
    faqs: [
      {
        q: 'Does minifying JSON change any data values?',
        a: 'No. Only insignificant whitespace outside string values is removed.',
      },
    ],
  }),
  makeTool({
    slug: 'base64-encoder',
    name: 'Base64 Encoder',
    category: 'developer',
    icon: 'Binary',
    shortDesc: 'Encode UTF-8 text into standard Base64 strings safely.',
    description:
      'Convert plain text, Unicode strings, or tokens into UTF-8 safe Base64 representation.',
    steps: [
      'Enter or paste text into the input box.',
      'Click Encode to Base64 and copy the result.',
    ],
    faqs: [
      {
        q: 'Does this support emojis and non-ASCII characters?',
        a: 'Yes. UtilityHub uses TextEncoder UTF-8 byte conversion so Unicode text encodes without errors.',
      },
    ],
  }),
  makeTool({
    slug: 'base64-decoder',
    name: 'Base64 Decoder',
    category: 'developer',
    icon: 'Binary',
    shortDesc: 'Decode Base64 strings back into readable UTF-8 text.',
    description:
      'Inspect Base64-encoded headers, payloads, and configuration strings locally.',
    steps: [
      'Paste a Base64 string into the input area.',
      'Click Decode Base64 to reveal the original UTF-8 text.',
    ],
    faqs: [
      {
        q: 'Why did decoding fail with an invalid character error?',
        a: 'Ensure the input contains only valid Base64 characters (A-Z, a-z, 0-9, +, /, =) without extra prose.',
      },
    ],
  }),
  makeTool({
    slug: 'url-encoder',
    name: 'URL Encoder',
    category: 'developer',
    icon: 'Link',
    shortDesc: 'Percent-encode query parameters and special characters safely for URLs.',
    description:
      'Encode reserved characters, spaces, and Unicode strings using JavaScript encodeURIComponent.',
    steps: [
      'Paste the string or query parameter value.',
      'Click Encode URL and copy the percent-encoded output.',
    ],
    faqs: [
      {
        q: 'Should I use this for full URLs or query parameters?',
        a: 'It uses encodeURIComponent, which is ideal for query parameter values and path segments.',
      },
    ],
  }),
  makeTool({
    slug: 'url-decoder',
    name: 'URL Decoder',
    category: 'developer',
    icon: 'Link',
    shortDesc: 'Decode percent-encoded URLs and query strings into human-readable text.',
    description:
      'Turn unreadable %20 and %3A query strings back into clean text for debugging.',
    steps: [
      'Paste an encoded URL or query string.',
      'Click Decode URL to view the decoded result.',
    ],
    faqs: [
      {
        q: 'What if the input contains malformed percent sequences?',
        a: 'UtilityHub catches malformed URI sequences and displays a clear error message.',
      },
    ],
  }),
  makeTool({
    slug: 'uuid-generator',
    name: 'UUID Generator',
    category: 'developer',
    icon: 'Fingerprint',
    shortDesc: 'Generate cryptographically random UUID v4 identifiers in bulk.',
    description:
      'Create 1 to 50 RFC 4122 Version 4 UUIDs using Web Crypto API randomness.',
    steps: [
      'Choose how many UUIDs to generate (1–50) and uppercase/lowercase format.',
      'Click Generate UUIDs and copy any or all results.',
    ],
    faqs: [
      {
        q: 'How are the UUIDs generated?',
        a: 'Using the browser’s built-in crypto.randomUUID() / crypto.getRandomValues() cryptographically strong RNG.',
      },
    ],
  }),
  makeTool({
    slug: 'password-generator',
    name: 'Password Generator',
    category: 'developer',
    icon: 'KeyRound',
    shortDesc: 'Generate strong, customizable random passwords using Web Crypto API.',
    description:
      'Build high-entropy passwords locally with configurable length and character classes.',
    steps: [
      'Set your desired password length and toggle uppercase, lowercase, numbers, and symbols.',
      'Click Generate Password and copy it directly to your clipboard.',
    ],
    faqs: [
      {
        q: 'Are generated passwords stored anywhere?',
        a: 'No. Passwords are generated purely in browser memory and never logged or transmitted.',
      },
    ],
  }),
  makeTool({
    slug: 'html-minifier',
    name: 'HTML Minifier',
    category: 'developer',
    icon: 'Code2',
    shortDesc: 'Remove HTML comments and redundant whitespace to shrink markup.',
    description:
      'Compact HTML snippets and email templates locally with before/after byte comparison.',
    steps: [
      'Paste your HTML markup.',
      'Click Minify HTML and copy or download the compact markup.',
    ],
    faqs: [
      {
        q: 'Does HTML Minifier strip HTML comments?',
        a: 'Yes, standard <!-- ... --> comments and redundant inter-tag whitespace are stripped.',
      },
    ],
  }),
  makeTool({
    slug: 'css-minifier',
    name: 'CSS Minifier',
    category: 'developer',
    icon: 'Code2',
    shortDesc: 'Minify CSS stylesheets by stripping comments and unnecessary whitespace.',
    description:
      'Shrink CSS rules cleanly for faster rendering without external build pipelines.',
    steps: [
      'Paste your CSS code.',
      'Click Minify CSS and inspect the byte savings.',
    ],
    faqs: [
      {
        q: 'Does CSS Minifier remove comments?',
        a: 'Yes, /* ... */ comments, trailing semicolons before closing braces, and extra whitespace are removed.',
      },
    ],
  }),
  makeTool({
    slug: 'js-minifier',
    name: 'JavaScript Minifier',
    category: 'developer',
    icon: 'FileCode',
    shortDesc: 'Strip JS comments and compact whitespace while preserving string literals.',
    description:
      'Lightweight local JavaScript minifier that protects quoted strings while removing comments and redundant spacing.',
    steps: [
      'Paste your JavaScript snippet.',
      'Click Minify JS to generate compact output.',
    ],
    faqs: [
      {
        q: 'Will URLs inside strings like https:// be broken?',
        a: 'No. String literals are temporarily protected before comment stripping so URLs inside quotes stay intact.',
      },
    ],
  }),
  makeTool({
    slug: 'case-converter',
    name: 'Case Converter',
    category: 'developer',
    icon: 'CaseSensitive',
    shortDesc: 'Convert text between camelCase, PascalCase, snake_case, kebab-case, Title, and UPPER.',
    description:
      'Transform variable names, headings, and copy between programming and editorial case conventions in one click.',
    steps: [
      'Enter or paste your text.',
      'Click any target case button (camelCase, snake_case, kebab-case, Title Case, etc.).',
      'Copy the converted text.',
    ],
    faqs: [
      {
        q: 'Can it convert from camelCase to snake_case directly?',
        a: 'Yes. The converter splits camelCase, underscores, and hyphens cleanly before rejoining in your chosen format.',
      },
    ],
  }),
  makeTool({
    slug: 'word-counter',
    name: 'Word Counter',
    category: 'developer',
    icon: 'AlignLeft',
    shortDesc: 'Count words, characters, sentences, paragraphs, and estimated reading time live.',
    description:
      'Get real-time writing metrics for essays, meta descriptions, tweets, and technical documentation.',
    steps: [
      'Type or paste your text into the editor.',
      'View live word, character, sentence, paragraph, and reading-time counters automatically.',
    ],
    faqs: [
      {
        q: 'How is reading time estimated?',
        a: 'Based on an average adult reading speed of 200 words per minute.',
      },
    ],
  }),
  makeTool({
    slug: 'regex-tester',
    name: 'Regex Tester',
    category: 'developer',
    icon: 'Regex',
    shortDesc: 'Test JavaScript regular expressions against sample text with match positions and groups.',
    description:
      'Debug regex patterns with configurable flags (g, i, m) and inspect every captured match and group index.',
    steps: [
      'Enter your regular expression pattern and flags.',
      'Paste test text to evaluate.',
      'Review all matches, character indices, and capture groups.',
    ],
    faqs: [
      {
        q: 'Which regex engine is used?',
        a: 'Native JavaScript RegExp (ECMAScript) running directly in your browser.',
      },
    ],
  }),
  makeTool({
    slug: 'timestamp-converter',
    name: 'Timestamp Converter',
    category: 'developer',
    icon: 'Clock',
    shortDesc: 'Convert Unix timestamps (seconds or milliseconds) to ISO 8601 and local dates and back.',
    description:
      'Translate epoch timestamps from logs, databases, and JWT claims into human-readable UTC and local time.',
    steps: [
      'Enter a Unix timestamp (seconds or milliseconds) or pick a calendar date/time.',
      'Inspect instant UTC, ISO 8601, local string, and epoch equivalents.',
    ],
    faqs: [
      {
        q: 'How does it distinguish seconds from milliseconds?',
        a: 'Timestamps with 13 or more digits are treated as milliseconds; 10-digit values are treated as seconds.',
      },
    ],
  }),
  makeTool({
    slug: 'color-code-converter',
    name: 'Color Code Converter',
    category: 'developer',
    icon: 'Pipette',
    shortDesc: 'Convert colors seamlessly between HEX, RGB, and HSL with live swatch preview.',
    description:
      'Pick a color visually or enter a HEX value to get copy-ready CSS RGB and HSL codes.',
    steps: [
      'Choose a color with the picker or type a HEX code (e.g., #4F46E5).',
      'Copy the generated HEX, RGB, or HSL CSS values.',
    ],
    faqs: [
      {
        q: 'Are 3-digit HEX shorthand codes supported?',
        a: 'Yes. Shorthand codes like #09f are expanded automatically.',
      },
    ],
  }),
  makeTool({
    slug: 'text-diff-checker',
    name: 'Text Diff Checker',
    category: 'developer',
    icon: 'GitCompare',
    shortDesc: 'Compare two text blocks line by line to highlight additions and removals.',
    description:
      'Spot configuration changes, code edits, or copy revisions with a clean line-by-line diff viewer.',
    steps: [
      'Paste the original text on the left and the modified text on the right.',
      'Click Compare Text to view highlighted added, removed, and unchanged lines.',
    ],
    faqs: [
      {
        q: 'How does the diff algorithm work?',
        a: 'It uses a line-level Longest Common Subsequence (LCS) comparison locally in your browser.',
      },
    ],
  }),
];

export const TOOLS_BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));

export function getToolsByCategory(categoryId) {
  return TOOLS.filter((t) => t.category === categoryId);
}

export function getCategoryBySlug(categorySlug) {
  return TOOL_CATEGORIES.find((c) => c.slug === categorySlug);
}
