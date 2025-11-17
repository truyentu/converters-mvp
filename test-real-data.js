/**
 * Test transformer with real DXF conversion data
 */

import { readFileSync } from 'fs';
import { convertAndValidate, getSparrowStats } from './src/utils/sparrowTransformer.js';

console.log('=== Testing with Real DXF Conversion Data ===\n');

// Test with the file that was working
console.log('Test 1: File that works (nest ok without bspline.json)');
try {
  const workingFile = readFileSync('nest ok without bspline.json', 'utf8');
  const workingJson = JSON.parse(workingFile);

  const result = convertAndValidate(workingJson);

  if (result.success) {
    console.log('✓ Conversion successful');
    const stats = getSparrowStats(result.data);
    console.log('Stats:', stats);
  } else {
    console.log('✗ Conversion failed');
    console.log('Errors:', result.errors);
  }

  if (result.warnings && result.warnings.length > 0) {
    console.log('Warnings:', result.warnings);
  }
} catch (error) {
  console.error('✗ Error:', error.message);
}

// Test with the user's latest file
console.log('\nTest 2: Latest user file (nesting_2parts)');
try {
  const userFile = readFileSync('c:\\Users\\brand\\Downloads\\nesting_2parts_20251115_165653 (3).json', 'utf8');
  const userJson = JSON.parse(userFile);

  const result = convertAndValidate(userJson);

  if (result.success) {
    console.log('✓ Conversion successful');
    const stats = getSparrowStats(result.data);
    console.log('Stats:', stats);

    // Show first item for verification
    console.log('\nFirst item:');
    console.log('  ID:', result.data.items[0].id);
    console.log('  Demand:', result.data.items[0].demand);
    console.log('  DXF:', result.data.items[0].dxf);
    console.log('  Points:', result.data.items[0].shape.data.length);
  } else {
    console.log('✗ Conversion failed');
    console.log('Errors:', result.errors);
  }

  if (result.warnings && result.warnings.length > 0) {
    console.log('Warnings:', result.warnings);
  }
} catch (error) {
  console.error('✗ Error:', error.message);
}

console.log('\n=== Real Data Tests Complete ===');
