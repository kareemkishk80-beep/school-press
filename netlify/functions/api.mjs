import {getStore} from '@netlify/blobs';
import {handle} from '../../lib/core.mjs';
import seed from '../../lib/seed.mjs';
export default (req,context)=>handle(req,{store:getStore({name:'press',consistency:'strong'}),seed,ip:context.ip});
export const config={path:'/api/*'};
