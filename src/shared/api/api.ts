// Compatibility shim: import from the specific modules in new code.
import { adminAuthApi } from './adminAuthApi';

export { requestLocal } from './httpClient';
export { edgeRes } from './edgeClient';
export const api = { auth: adminAuthApi };
