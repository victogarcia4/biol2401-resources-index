import { catalogResponse } from '../../lib/catalog-response.mjs';
export default request=>catalogResponse(request,'html');
export const config={path:['/full-index.html','/full-index'],preferStatic:false};
