import { baseConfig } from '@sos/config/eslint/base.mjs';
import {
  FORBID_NONLEAF_FROM_SCORE_ENGINE,
  FORBID_WEB_RENDERING_FROM_NATIVE,
} from '@sos/config/eslint/boundaries.mjs';

export default baseConfig([
  ...FORBID_NONLEAF_FROM_SCORE_ENGINE,
  ...FORBID_WEB_RENDERING_FROM_NATIVE,
]);
