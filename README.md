# MVP DXF to JSON Converter

Convert DXF files to sparroWASM nesting JSON format.

## 📋 Overview

This is a standalone web application that converts AutoCAD DXF files into JSON format compatible with [sparroWASM](https://jeroengar.github.io/sparroWASM/) nesting optimizer.

### Purpose

- **Test DXF parsing** before integrating into main application
- **Validate JSON format** with sparroWASM web demo
- **Quick iteration** on conversion logic
- **Standalone tool** for DXF → JSON conversion

## 🚀 Quick Start

### Installation

```bash
# Navigate to project directory
cd mvp-dxf-converter

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
# Build optimized version
npm run build

# Preview production build
npm run preview
```

## 💡 How to Use

### Step 1: Upload DXF Files

1. Click the upload zone or drag & drop DXF files
2. Select one or multiple DXF files
3. See file list with sizes

### Step 2: Configure Settings (Optional)

Click "Settings" to expand options:

**Bin Size:**
- Width: Sheet width in mm (default: 1500)
- Height: Sheet height in mm (default: 6000)

**Nesting Settings:**
- Part Spacing: Gap between parts in mm (default: 5)
- Allow Rotations: Enable 0°, 90°, 180°, 270° rotations

**Conversion Settings:**
- Arc Segments: Points per arc/circle (default: 16)
- Tolerance: Point matching tolerance (default: 0.1)
- Auto-close: Automatically close open contours

**Presets:**
- Standard: Default settings
- High Precision: Tighter tolerances, more arc segments
- Large Sheet: Bigger bin size

### Step 3: Convert

1. Click "Convert to JSON" button
2. Wait for conversion (usually < 1 second)
3. See conversion status and any errors/warnings

### Step 4: Download or Copy JSON

- Click "📋 Copy" to copy JSON to clipboard
- Click "💾 Download" to save JSON file
- JSON is formatted with syntax highlighting

### Step 5: Test with sparroWASM

1. Go to https://jeroengar.github.io/sparroWASM/
2. Upload the generated JSON file
3. Run nesting optimization
4. Verify results

## 📁 Sample Files

Sample DXF files are included in `public/samples/`:

- `rectangle.dxf` - Simple 100×50mm rectangle
- `circle.dxf` - Circle with 25mm radius
- `rectangle-with-hole.dxf` - Rectangle with circular hole

## 🔧 Supported DXF Entities

### ✅ Fully Supported

- **LINE** - Straight line segments
- **CIRCLE** - Circles (discretized to polygons)
- **ARC** - Arc segments (discretized to polyline)
- **LWPOLYLINE** - Lightweight polylines
- **POLYLINE** - Legacy polylines

### ⚠️ Partial Support

- **ELLIPSE** - Converted to approximate circle
- **LWPOLYLINE with bulge** - Warning logged, basic conversion

### ❌ Not Supported (Ignored)

- SPLINE
- TEXT/MTEXT
- HATCH
- DIMENSION
- BLOCK references
- 3D entities

## 📊 JSON Output Format

### Example

```json
{
  "bin": {
    "width": 1500,
    "height": 6000
  },
  "items": [
    {
      "id": 1,
      "quantity": 1,
      "shape": {
        "exterior": [
          [0, 0],
          [100, 0],
          [100, 50],
          [0, 50]
        ],
        "interiors": []
      },
      "allowed_rotations": [0, 90, 180, 270]
    }
  ],
  "config": {
    "spacing": 5,
    "rotation_steps": 4
  }
}
```

### Field Descriptions

- **bin**: Sheet/bin dimensions (mm)
- **items**: Array of parts to nest
  - **id**: Unique part ID
  - **quantity**: Number of copies (default: 1)
  - **shape.exterior**: Outer polygon points (CCW)
  - **shape.interiors**: Array of holes (CCW)
  - **allowed_rotations**: Rotation angles in degrees
- **config**: Nesting configuration
  - **spacing**: Gap between parts (mm)
  - **rotation_steps**: Number of rotation angles

## 🏗️ Project Structure

```
mvp-dxf-converter/
├── public/
│   └── samples/              # Sample DXF files
├── src/
│   ├── components/           # React UI components
│   │   ├── FileUploader.jsx
│   │   ├── Settings.jsx
│   │   ├── JsonPreview.jsx
│   │   └── ConversionStatus.jsx
│   ├── core/                 # Core conversion logic
│   │   ├── dxfParser.js      # DXF parsing wrapper
│   │   ├── contourBuilder.js # Entity grouping
│   │   ├── converter.js      # Main converter
│   │   ├── geometryUtils.js  # Geometry operations
│   │   └── jsonFormatter.js  # JSON formatting
│   ├── utils/                # Utilities
│   │   └── fileHelpers.js    # File I/O
│   ├── App.jsx               # Main app component
│   └── main.jsx              # Entry point
├── package.json
├── vite.config.js
└── README.md
```

## 🐛 Troubleshooting

### No entities found

**Cause:** DXF file has no supported entities
**Solution:** Check file in CAD software, ensure it has LINE/CIRCLE/ARC/POLYLINE

### Open contour detected

**Cause:** Entities don't form closed loop
**Solution:**
- Enable "Auto-close" in settings
- Fix DXF in CAD software
- Increase tolerance

### JSON validation failed

**Cause:** Generated JSON doesn't match sparroWASM format
**Solution:** Check conversion status errors, report issue

### File upload fails

**Cause:** Invalid DXF format
**Solution:** Ensure file is valid DXF (not DWG), check file encoding (UTF-8/ASCII)

## 📝 Known Limitations

1. **No bulge handling**: LWPOLYLINE bulge (arc segments) shows warning
2. **Simple hole detection**: Uses bounding box, not point-in-polygon
3. **No TEXT extraction**: Text entities ignored
4. **Single part per file**: Each DXF becomes one item (multi-part DXF creates one merged item)

## 🔮 Future Enhancements

- [ ] LWPOLYLINE bulge to arc conversion
- [ ] Better hole detection (point-in-polygon algorithm)
- [ ] Multi-part DXF support (separate by layer/contour)
- [ ] Geometry preview (SVG/Canvas visualization)
- [ ] DXF validation and healing tools
- [ ] Export to other formats (SVG, etc.)

## 📚 Related Documentation

- [MVP Plan](../docs/MVP_DXF_TO_JSON_CONVERTER.md)
- [Master Plan](../docs/KE_HOACH_TONG_THE.md)
- [DXF Parser Docs](../docs/dxf_parser_documentation.md)

## 🔗 Links

- [sparroWASM Web Demo](https://jeroengar.github.io/sparroWASM/)
- [sparroWASM GitHub](https://github.com/JeroenGar/sparroWASM)
- [DXF Parser Library](https://github.com/gdsestimating/dxf-parser)

## 📄 License

This is an internal MVP tool for testing DXF conversion logic.

## 🆘 Support

For issues or questions:
1. Check troubleshooting section above
2. Review conversion errors/warnings in UI
3. Test with sample DXF files first
4. Refer to documentation in `/docs`

---

**Version:** 1.0.0
**Last Updated:** November 2025
**Status:** MVP - Ready for Testing
