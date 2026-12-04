import { COOKIE_NAME } from "../lib/session.js";
import { getSessionUserService } from "../services/authService.js";
export const optionalAuth = async (req,res,next) => {
 try {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
   req.user = await getSessionUserService(token);
   if (!req.user) return res.status(401).json({success:false,message:"Session expired"});
  }
  next();
 } catch(error) { next(error); }
};
