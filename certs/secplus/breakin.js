// The break-in labs of Security+ (#breakin). Each lab is content in its own file, and js/breakin.js draws and runs them.
import login from './breakin-login.js';
import files from './breakin-files.js';
import forge from './breakin-forge.js';

export default {
  title: 'Break-in labs',
  labs: [login, files, forge],
};
