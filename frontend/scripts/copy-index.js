'use strict';

const fs = require('fs-extra');

var source = './src/index_locale.html';
var target = './dist/fluxo-frontend/index.html';

fs.copySync(source, target, {recursive: true});

console.log('\x1b[34m=====\x1b[0m Fichero \x1b[32m[/src/index_locale.html] \x1b[0mgenerado en \x1b[32m[/dist/fluxo-frontend] \x1b[34m=====\x1b[0m');