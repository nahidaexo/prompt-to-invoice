import {getSupabaseAdmin} from "../config/supabase.js";
import {getPlan,normalizePlanKey,normalizeBillingCycle,publicPlan} from "../config/plans.js";
export class PlanError extends Error{constructor(message,status=403,extra={}){super(message);this.name="PlanError";this.status=status;Object.assign(this,extra);}}
const db=()=>getSupabaseAdmin();
async function profile(id){const{data,error}=await db().from("profiles").select("*").eq("id",id).maybeSingle();if(error)throw error;return data;}
export async function countInvoicesThisMonth(id){const d=new Date();d.setDate(1);d.setHours(0,0,0,0);const{count,error}=await db().from("invoices").select("id",{count:"exact",head:true}).eq("owner",id).gte("created_at",d.toISOString());if(error)throw error;return count||0;}
export async function countBusinessProfiles(id){const{count,error}=await db().from("business_profiles").select("id",{count:"exact",head:true}).eq("owner",id);if(error)throw error;return count||0;}
export async function countTeamSeats(id){const{count,error}=await db().from("team_members").select("id",{count:"exact",head:true}).eq("owner",id).in("status",["invited","active"]);if(error)throw error;return 1+(count||0);}
export async function getUsage(id){const[u,invoicesThisMonth,businessProfiles,teamSeats]=await Promise.all([profile(id),countInvoicesThisMonth(id),countBusinessProfiles(id),countTeamSeats(id)]);const plan=getPlan(u?.plan);return{plan:publicPlan(plan.key,normalizeBillingCycle(u?.billing_cycle)),usage:{invoicesThisMonth,businessProfiles,teamSeats},subscription:{status:u?.subscription_status||"active",renewsAt:u?.plan_renews_at||null,cancelAtPeriodEnd:Boolean(u?.cancel_at_period_end),startedAt:u?.plan_started_at||null}};}
export function planAllows(user,feature){return Boolean(getPlan(user?.plan).limits[feature]);}
export function assertPlanFeature(user,feature,message){if(!planAllows(user,feature))throw new PlanError(message||`Your ${getPlan(user?.plan).name} plan does not include ${feature}.`,403,{upgrade:true});}
async function assertLimit(id,feature,countFn,message){const user=await profile(id);if(!user)throw new PlanError("Authentication required",401);const limit=getPlan(user.plan).limits[feature];if(Number.isFinite(limit)){const used=await countFn(id);if(used>=limit)throw new PlanError(message||`Your plan limit (${limit}) has been reached.`,402,{upgrade:true,limit,used});}return user;}
export async function assertCanCreateInvoice(id){return assertLimit(id,"invoicesPerMonth",countInvoicesThisMonth,"Your monthly invoice limit has been reached.");}
export async function assertCanCreateBusinessProfile(id){return assertLimit(id,"businessProfiles",countBusinessProfiles,"Your business profile limit has been reached.");}
export async function assertCanAddTeamSeat(id){const user=await profile(id);if(!user)throw new PlanError("Authentication required",401);const limit=getPlan(user.plan).limits.teamSeats,used=await countTeamSeats(id);if(used>=limit)throw new PlanError(`Your plan includes ${limit} team seat(s).`,402,{upgrade:true,limit,used});return user;}
export async function publicUserPlan(id){return getUsage(id);}
export {normalizePlanKey,normalizeBillingCycle};
