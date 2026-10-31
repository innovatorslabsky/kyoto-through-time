const fs = require('fs');
const { PNG } = require('pngjs');

// Load meadow base
const meadowPng = PNG.sync.read(fs.readFileSync('meadow_orig.png'));

console.log('Testing batch script setup. Meadow width:', meadowPng.width, 'height:', meadowPng.height);
