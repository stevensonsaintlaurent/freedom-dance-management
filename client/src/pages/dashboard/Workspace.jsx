import {useEffect,useState,useRef,useCallback} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import api from '../../api/axios';
import {useAuth} from '../../auth/AuthContext';
import {money,button,field,ErrorText} from '../../components/checkout/ui';
import {errorMessage,pendingOnlineOrders,recoverOnlineOrder} from '../../api/checkoutApi';
import EmbeddedPayment from '../../components/checkout/EmbeddedPayment';
export const panel='rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-3';
export function Frame({title,children}){return <section className="space-y-5 text-white"><h1 className="text-3xl font-bold">{title}</h1>{children}</section>}
export function useLoad(path){const [data,setData]=useState(null),[error,setError]=useState(''),[version,setVersion]=useState(0);useEffect(()=>{let live=true;setData(null);setError('');api.get(path).then(r=>live&&setData(r.data)).catch(e=>live&&setError(errorMessage(e)));return()=>{live=false}},[path,version]);return {data,error,reload:()=>setVersion(v=>v+1)}}
export function Loading({data,error}){return <><ErrorText message={error}/>{!data&&!error&&<p>Loading…</p>}</>}
export function date(v){return v?String(v).slice(0,10):'—'}
function PendingPayments({onChange}){const [session,setSession]=useState(null);const navigate=useNavigate();const onComplete=useCallback(()=>navigate("/checkout/success?session_id="+encodeURIComponent(session.sessionId)),[navigate,session?.sessionId]);const [orders,setOrders]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);const {user}=useAuth();const lock=useRef(false);useEffect(()=>{let live=true;setOrders([]);pendingOnlineOrders().then(v=>live&&setOrders(v)).catch(e=>live&&setError(errorMessage(e)));return()=>{live=false}},[user?.id]);async function act(id,action){if(lock.current)return;if(action==='cancel'&&!window.confirm('Cancel unpaid checkout?'))return;lock.current=true;setBusy(true);setError('');try{const r=await recoverOnlineOrder(id,action);if(r.clientSecret){setSession(r);return;}if(r.checkoutUrl){window.location.assign(r.checkoutUrl);return;}setSession(null);setOrders(await pendingOnlineOrders());onChange();setError(r.order?.status==='COMPLETED'?'Payment confirmed. Refresh your dashboard.':r.order?.status==='EXPIRED'?'Reservation released.':'Payment status: '+(r.order?.status||'review required'));}catch(e){setError(errorMessage(e))}finally{lock.current=false;setBusy(false)}}return <section className={panel}><h2>Pending online payments</h2>{session&&<EmbeddedPayment key={session.sessionId} session={session} onComplete={onComplete}/>}<ErrorText message={error}/>{orders.map(o=><article key={o.id}><p>{o.reference} · {money(o.totalCents)}</p><button disabled={busy} className={button} onClick={()=>act(o.id,'resume')}>Resume / verify</button> <button disabled={busy} className={button} onClick={()=>act(o.id,'cancel')}>Cancel unpaid</button></article>)}</section>}

function canCancelMembershipBooking(b) {
    if (!b.membershipBooking || b.status !== "CONFIRMED") {
        return false;
    }

    if (b.attendanceStatus) return false;

    const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Los_Angeles",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date()).map(p => [p.type, p.value])
    );

    const today = parts.year + "-" + parts.month + "-" + parts.day;
    const classDate = date(b.classDate);

    if (classDate > today) return true;
    if (classDate !== today) return false;

    const start = b.weeklyClass?.startTimeMinutes;

    if (!Number.isInteger(start)) return false;

    const now = Number(parts.hour) * 60 + Number(parts.minute);

    return start > now;
}

export function DancerWorkspace({mode='all'}){const overview=useLoad('/customer/overview'),members=useLoad('/memberships/me');const [error,setError]=useState(''),[busy,setBusy]=useState(false);const lock=useRef(false);async function cancel(b){if(lock.current||!canCancelMembershipBooking(b)||!window.confirm('Cancel this membership reservation? Cancellations less than 24 hours before class consume the credit.'))return;lock.current=true;setBusy(true);setError('');try{await api.patch('/weekly-bookings/membership/'+b.id+'/cancel');overview.reload();members.reload()}catch(e){setError(errorMessage(e))}finally{lock.current=false;setBusy(false)}}return <Frame title={mode==='membership'?'My membership':mode==='bookings'?'My bookings and orders':'My dance dashboard'}><Link className={button} to="/schedule">Book a class</Link> <Link to="/pricing">Explore memberships</Link><ErrorText message={error}/>{mode!=='bookings'&&<><h2 className="text-xl font-bold">Memberships</h2><Loading {...members}/>{members.data?.memberships.length===0&&<p>No memberships yet.</p>}{members.data?.memberships.map(m=><article className={panel} key={m.id}><h3>{m.planName} — {m.status}</h3><p>Period ends: {date(m.currentPeriodEnd)} · {m.accessActive?'Access active':'Access inactive'}</p>{m.benefits.map(b=><p key={b.id}>{b.name} · {b.isUnlimited?'Unlimited':`${b.remainingUnits} remaining`} · {b.unit} · {date(b.periodStart)} to {date(b.periodEnd)}</p>)}</article>)}</>}{mode!=='membership'&&<><h2 className="text-xl font-bold">Reservations (latest 100)</h2><Loading {...overview}/>{overview.data?.bookings.length===0&&<p>No linked reservations.</p>}{overview.data?.bookings.map(b=><article className={panel} key={b.id}><h3>{b.weeklyClass.title}</h3><p>{date(b.classDate)} · {b.status} · {money(b.priceCents)}</p><p>{b.bookingReference}</p>{canCancelMembershipBooking(b)&&<button className={button} disabled={busy} onClick={()=>cancel(b)}>Cancel reservation</button>}</article>)}<PendingPayments onChange={()=>{overview.reload();members.reload();}}/><h2 className="text-xl font-bold">Orders (latest 100)</h2>{overview.data?.orders.map(o=><article className={panel} key={o.id}><p>{o.reference}</p><p>{date(o.createdAt)} · {o.status} · {o.paymentStatus} · {money(o.totalCents)}</p>{o.items.map(i=><p key={i.id}>{i.title} — {i.status}</p>)}</article>)}<p className="text-zinc-400">Guest and older unlinked bookings are not automatically attached to your account. Contact the studio for assistance.</p></>}</Frame>}
export function InstructorWorkspace(){const {user}=useAuth();const load=useLoad('/weekly-classes');return <Frame title="My teaching schedule"><Loading {...load}/><Link className={button} to="/instructor/bookings">Student bookings</Link> <Link to="/instructor/attendance">Attendance</Link>{load.data?.classes.filter(c=>c.instructorId===user.id).map(c=><article className={panel} key={c.id}><h2>{c.title}</h2><p>{c.dayOfWeek} · {Math.floor(c.startTimeMinutes/60)}:{String(c.startTimeMinutes%60).padStart(2,'0')} · {c.durationMinutes} minutes · Las Vegas time</p><p>{c.room?.name} · Capacity {c.capacity}</p></article>)}</Frame>}
export function StaffWorkspace(){return <Frame title="Studio management"><div className="grid gap-4 sm:grid-cols-2">{[['Orders and payments','/manager/orders'],['Membership plans','/manager/membership-plans'],['Subscriptions','/manager/subscriptions'],['Class bookings','/manager/bookings'],['Weekly classes','/manager/weekly-classes'],['Events','/manager/events'],['Attendance','/manager/attendance'],['Staff','/manager/staff']].map(([label,to])=><Link className={panel} key={to} to={to}>{label}</Link>)}</div></Frame>}
