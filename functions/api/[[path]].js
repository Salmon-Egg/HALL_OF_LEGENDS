import { handleApi } from '../../server/api.mjs';

export function onRequest({ request, env }) {
  return handleApi(request, env);
}
