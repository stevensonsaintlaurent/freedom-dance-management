import {Router} from 'express';
import prisma from '../lib/prisma.js';
import {requireAuth,requireRole} from '../middleware/authMiddleware.js';
const router=Router();
router.use(requireAuth,requireRole('MEMBER'));
router.get('/overview',async(req,res,next)=>{try{
 const userId=req.user.id;
 const [orders,bookings]=await prisma.$transaction([
 prisma.order.findMany({where:{userId},orderBy:{createdAt:'desc'},take:100,select:{id:true,reference:true,status:true,paymentStatus:true,totalCents:true,paidCents:true,refundedCents:true,createdAt:true,items:{select:{id:true,title:true,status:true,serviceDate:true}}}}),
 prisma.weeklyClassBooking.findMany({where:{OR:[{orderItem:{order:{userId}}},{membershipUsages:{some:{participant:{userId},action:'RESERVE'}}}]},orderBy:{classDate:'desc'},take:100,select:{id:true,bookingReference:true,classDate:true,status:true,attendanceStatus:true,priceCents:true,weeklyClass:{select:{title:true,startTimeMinutes:true}},membershipUsages:{where:{participant:{userId},action:'RESERVE'},select:{id:true},take:1}}})]);
 res.json({success:true,orders,bookings:bookings.map(({membershipUsages,...b})=>({...b,membershipBooking:membershipUsages.length>0}))});
}catch(e){next(e)}});
export default router;
