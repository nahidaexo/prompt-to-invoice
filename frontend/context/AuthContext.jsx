"use client";

import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";

const AuthContext=createContext(null);
const SESSION_KEY="prompt-to-invoice.supabase.session";
const SUPABASE_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const BASE_URL=SUPABASE_URL? (SUPABASE_URL.endsWith("/")?SUPABASE_URL.slice(0,-1):SUPABASE_URL):"";

function readSession(){try{return JSON.parse(localStorage.getItem(SESSION_KEY)||"null");}catch{return null;}}
function writeSession(session){try{if(session)localStorage.setItem(SESSION_KEY,JSON.stringify(session));else localStorage.removeItem(SESSION_KEY);}catch{}}
function mapUser(user){return user?{id:user.id,name:user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split("@")[0]||"",email:user.email||"",createdAt:user.created_at||null}:null;}
async function authRequest(path,body){
 if(!BASE_URL||!SUPABASE_KEY)throw new Error("Supabase public environment variables are missing.");
 const response=await fetch(BASE_URL+"/auth/v1/"+path,{method:"POST",headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY},body:JSON.stringify(body)});
 const data=await response.json().catch(()=>({}));
 if(!response.ok){
  const message=data.msg||data.message||data.error_description||data.error||"Authentication failed.";
  if(response.status===429){
   const error=new Error(/email rate limit|over_email_send_rate_limit/i.test(String(message)+" "+(data.error_code||""))?"Confirmation emails are temporarily unavailable because the sending limit has been reached. If you already received an email, use that link. Otherwise try later, and avoid repeated signup requests.":"Too many authentication attempts. Please try again later.");
   error.rateLimited=true;
   throw error;
  }
  throw new Error(message);
 }
 return data;
}

export function AuthProvider({children}){
 const [session,setSession]=useState(null);
 const [user,setUser]=useState(null);
 const [isLoaded,setIsLoaded]=useState(false);
 const applySession=useCallback(next=>{setSession(next);writeSession(next);setUser(mapUser(next?.user));setIsLoaded(true);},[]);
 const refreshSession=useCallback(async(current)=>{
  if(!current?.refresh_token)return null;
  const next=await authRequest("token?grant_type=refresh_token",{refresh_token:current.refresh_token});
  const merged={...next,expires_at:Math.floor(Date.now()/1000)+(next.expires_in||3600)};
  applySession(merged);return merged;
 },[applySession]);
 const getToken=useCallback(async()=>{
  let current=session||readSession();
  if(!current?.access_token)return null;
  if(current.expires_at&&current.expires_at<Date.now()/1000+60){
   try{current=await refreshSession(current);}catch{applySession(null);return null;}
  }
  return current?.access_token||null;
 },[session,refreshSession,applySession]);

 useEffect(()=>{
  let active=true;
  (async()=>{
   // Supabase email verification uses the implicit flow and sends the
   // authenticated session in the redirect URL fragment.
   const fragment=new URLSearchParams(window.location.hash.slice(1));
   const callbackError=fragment.get("error_description");
   const callbackAccessToken=fragment.get("access_token");
   const callbackRefreshToken=fragment.get("refresh_token");
   if(callbackError||callbackAccessToken){
    window.history.replaceState(null,"",window.location.pathname+window.location.search);
   }
   if(callbackError){
    if(active){setIsLoaded(true);setSession(null);setUser(null);}
    // The login page can display a friendly, retryable confirmation error.
    if(window.location.pathname==="/login"){
      const url=new URL(window.location.href);
      url.searchParams.set("auth_error",callbackError);
      window.history.replaceState(null,"",url.pathname+url.search);
    }
    return;
   }
   if(callbackAccessToken&&callbackRefreshToken){
    try{
     const res=await fetch(BASE_URL+"/auth/v1/user",{headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+callbackAccessToken}});
     if(!res.ok)throw new Error("Invalid confirmation session");
     const verifiedUser=await res.json();
     const expiresIn=Number(fragment.get("expires_in"))||3600;
     if(active)applySession({access_token:callbackAccessToken,refresh_token:callbackRefreshToken,token_type:"bearer",expires_in:expiresIn,expires_at:Math.floor(Date.now()/1000)+expiresIn,user:verifiedUser});
     return;
    }catch{if(active)applySession(null);return;}
   }
   const stored=readSession();
   if(!stored){if(active){setIsLoaded(true);setSession(null);setUser(null);}return;}
   try{
    let current=stored;
    if(current.expires_at&&current.expires_at<Date.now()/1000+60)current=await refreshSession(current);
    if(!current?.access_token)throw new Error("Session expired");
    const response=await fetch(BASE_URL+"/auth/v1/user",{headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+current.access_token}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error("Session expired");
    if(active)applySession({...current,user:data,expires_at:current.expires_at||Math.floor(Date.now()/1000)+3600});
   }catch{if(active)applySession(null);}
   finally{if(active)setIsLoaded(true);}
  })();
  return()=>{active=false;};
 },[applySession,refreshSession]);

 const register=useCallback(async({name,email,password})=>{
  try{
   const redirectTo=typeof window!=="undefined"?window.location.origin+"/login":undefined;
   const data=await authRequest("signup?redirect_to="+encodeURIComponent(redirectTo),{email:email.trim().toLowerCase(),password,data:{full_name:name.trim(),name:name.trim()}});
   if(data.access_token){applySession({...data,expires_at:Math.floor(Date.now()/1000)+(data.expires_in||3600)});return{ok:true};}
   return{ok:true,needsEmailConfirmation:true};
  }catch(e){return{ok:false,error:e.message||"Registration failed",rateLimited:Boolean(e.rateLimited)};}
 },[applySession]);
 const resendConfirmation=useCallback(async(email)=>{
  try{
   const redirectTo=window.location.origin+"/login";
   await authRequest("resend?redirect_to="+encodeURIComponent(redirectTo),{type:"signup",email:email.trim().toLowerCase()});
   return{ok:true};
  }catch(e){return{ok:false,error:e.message||"Unable to resend confirmation email"};}
 },[]);
 const login=useCallback(async({email,password})=>{
  try{const data=await authRequest("token?grant_type=password",{email:email.trim().toLowerCase(),password});applySession({...data,expires_at:Math.floor(Date.now()/1000)+(data.expires_in||3600)});return{ok:true};}
  catch(e){return{ok:false,error:e.message||"Login failed"};}
 },[applySession]);
 const logout=useCallback(async()=>{
  const current=session||readSession();
  try{if(current?.access_token)await fetch(BASE_URL+"/auth/v1/logout",{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+current.access_token}});}catch{}
  applySession(null);
 },[session,applySession]);
 const value=useMemo(()=>({user,token:session?.access_token||null,isLoaded,isSignedIn:Boolean(session?.access_token&&user),getToken,login,register,resendConfirmation,logout,signOut:logout}),[user,session,isLoaded,getToken,login,register,resendConfirmation,logout]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error("useAuth must be used within an <AuthProvider>");return ctx;}
export function SignedIn({children}){const{isSignedIn}=useAuth();return isSignedIn?<>{children}</>:null;}
export function SignedOut({children}){const{isSignedIn,isLoaded}=useAuth();return isLoaded&&!isSignedIn?<>{children}</>:null;}
