import { catalogResponse } from '../../lib/catalog-response.mjs';
export default request=>catalogResponse(request);
export const config={path:'/api/catalog',preferStatic:false};
