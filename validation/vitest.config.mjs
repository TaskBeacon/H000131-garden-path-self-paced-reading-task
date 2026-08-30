import {fileURLToPath} from 'node:url';
const runtime=fileURLToPath(new URL('../../psyflow-web-task131/',import.meta.url)).replaceAll('\\','/');
const workspace=fileURLToPath(new URL('../../',import.meta.url)).replaceAll('\\','/');
const own=fileURLToPath(new URL('../tests/parity.test.ts',import.meta.url)).replaceAll('\\','/');
export default {root:runtime,cacheDir:workspace+'tmp/at131-vitest-cache',resolve:{alias:{'psyflow-web':runtime+'src/index.ts'}},server:{fs:{allow:[workspace]}},test:{environment:'jsdom',globals:true,include:[own,'tests/unit/block-unit.test.ts','tests/unit/task-settings.test.ts','tests/unit/stim-bank.test.ts','tests/unit/stage-plugin.test.ts','tests/unit/reducer.test.ts','tests/unit/monotonic-clock.test.ts','tests/unit/configured-text-wrap.test.ts']}};
