/**
 * Tests for sparroWASM JSON Transformer
 */

import { convertToSparrowFormat, validateSparrowFormat, convertAndValidate } from './sparrowTransformer.js';

// Test data - DXF converter format
const sampleDxfJson = {
  name: "test_conversion",
  bin: {
    width: 1500,
    height: 6000
  },
  items: [
    {
      id: 0,
      quantity: 2,
      metadata: {
        filename: "test.dxf"
      },
      allowed_rotations: [0, 90, 180, 270],
      shape: {
        exterior: [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
          [0, 0]
        ]
      }
    }
  ]
};

console.log('=== Testing sparroWASM Transformer ===\n');

// Test 1: Basic conversion
console.log('Test 1: Basic Conversion');
try {
  const sparrowJson = convertToSparrowFormat(sampleDxfJson);
  console.log('✓ Conversion successful');
  console.log('Output:', JSON.stringify(sparrowJson, null, 2));
} catch (error) {
  console.error('✗ Conversion failed:', error.message);
}

// Test 2: Validation
console.log('\nTest 2: Validation');
try {
  const sparrowJson = convertToSparrowFormat(sampleDxfJson);
  const validation = validateSparrowFormat(sparrowJson);

  if (validation.valid) {
    console.log('✓ Validation passed');
  } else {
    console.log('✗ Validation failed');
    console.log('Errors:', validation.errors);
  }

  if (validation.warnings.length > 0) {
    console.log('Warnings:', validation.warnings);
  }
} catch (error) {
  console.error('✗ Validation error:', error.message);
}

// Test 3: Convert and validate combined
console.log('\nTest 3: Convert and Validate');
try {
  const result = convertAndValidate(sampleDxfJson);

  if (result.success) {
    console.log('✓ Convert and validate successful');
    console.log('Data:', JSON.stringify(result.data, null, 2));
  } else {
    console.log('✗ Convert and validate failed');
    console.log('Errors:', result.errors);
  }
} catch (error) {
  console.error('✗ Error:', error.message);
}

// Test 4: Handle already-converted format
console.log('\nTest 4: Already-converted Format (should still work)');
const alreadyConverted = {
  name: "already_converted",
  strip_height: 6000,
  items: [
    {
      id: 1,
      demand: 5,
      dxf: "shape.dxf",
      allowed_orientations: [0.0, 90.0, 180.0, 270.0],
      shape: {
        type: "simple_polygon",
        data: [
          [0, 0],
          [20, 0],
          [20, 20],
          [0, 20],
          [0, 0]
        ]
      }
    }
  ]
};

try {
  const sparrowJson = convertToSparrowFormat(alreadyConverted);
  const validation = validateSparrowFormat(sparrowJson);

  if (validation.valid) {
    console.log('✓ Already-converted format handled correctly');
  } else {
    console.log('✗ Validation failed:', validation.errors);
  }
} catch (error) {
  console.error('✗ Error:', error.message);
}

console.log('\n=== Tests Complete ===');
