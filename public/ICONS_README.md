# PWA Icons Required

## Required Icon Files (Place in `/public` folder)

Bạn cần tạo các icon files sau đây để PWA hoạt động đầy đủ:

### 1. **pwa-192x192.png** (REQUIRED)
- Size: 192×192 pixels
- Format: PNG
- Purpose: Android home screen icon
- Background: Solid color recommended

### 2. **pwa-512x512.png** (REQUIRED)
- Size: 512×512 pixels
- Format: PNG
- Purpose: Splash screen, high-res icon
- Background: Solid color recommended

### 3. **maskable-icon-512x512.png** (REQUIRED for Android)
- Size: 512×512 pixels
- Format: PNG
- Purpose: Adaptive icon for modern Android
- **IMPORTANT**: Logo must fit within central 409×409 circle (80% safe zone)
- Test at: https://maskable.app

### 4. **apple-touch-icon.png** (Recommended for iOS)
- Size: 180×180 pixels
- Format: PNG
- Purpose: iOS home screen icon

### 5. **favicon.ico** (Recommended)
- Size: 32×32 or 16×16 pixels
- Format: ICO
- Purpose: Browser tab icon

## Quick Generation Options

### Option 1: Online Generator (Fastest)
1. Go to https://www.pwabuilder.com/imageGenerator
2. Upload your logo (square, min 512×512)
3. Download generated package
4. Copy PNG files to `/public`

### Option 2: Manual with Design Software
- **Figma**: Export at multiple sizes
- **Photoshop**: Save for Web (PNG-24)
- **Canva**: Use custom size, export PNG

### Option 3: Command Line (if you have source image)
```bash
# Install sharp-cli
npm install -g sharp-cli

# Generate from source (1024×1024 recommended)
sharp -i icon-source.png -o pwa-192x192.png resize 192 192
sharp -i icon-source.png -o pwa-512x512.png resize 512 512
sharp -i icon-source.png -o maskable-icon-512x512.png resize 512 512
sharp -i icon-source.png -o apple-touch-icon.png resize 180 180
```

## Temporary Placeholder Icons

While testing PWA functionality, you can create simple colored squares:

**Using ImageMagick:**
```bash
convert -size 192x192 xc:#2196f3 -pointsize 72 -fill white -gravity center -annotate +0+0 "DXF" pwa-192x192.png
convert -size 512x512 xc:#2196f3 -pointsize 200 -fill white -gravity center -annotate +0+0 "DXF" pwa-512x512.png
convert -size 512x512 xc:#2196f3 -pointsize 200 -fill white -gravity center -annotate +0+0 "DXF" maskable-icon-512x512.png
convert -size 180x180 xc:#2196f3 -pointsize 60 -fill white -gravity center -annotate +0+0 "DXF" apple-touch-icon.png
```

**Or use online tool:**
https://placeholder.com/ → Generate colored squares

## Design Guidelines

- **Simple & Clear**: Icon should be recognizable at small sizes
- **High Contrast**: Use contrasting colors for visibility
- **No Text** (except in maskable safe zone): Small text is hard to read
- **Consistent Branding**: Use your app's color scheme (#2196f3 is current theme)
- **Test on Real Devices**: Icons look different on actual phones

## Current Status

❌ Icons not yet created
✅ vite.config.js configured to use icons
✅ index.html meta tags ready

**Next Step**: Create icons using one of the options above, then restart dev server to test PWA install!
