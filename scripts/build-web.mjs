// Copies the static game into www/ for Capacitor (Android APK). No bundling needed.
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const OUT = 'www';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of ['index.html', 'styles.css', 'sw.js', 'manifest.webmanifest', 'icons', 'js']) cpSync(f, `${OUT}/${f}`, { recursive: true });
console.log('web build → www/');
