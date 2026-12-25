import {useEffect,useState} from 'react'
import type {Session} from '@supabase/supabase-js'
import {supabase} from '../lib/supabase'
import {SignIn} from '../components/SignIn'
import {controlCenterReturnKey} from '../controlCenterRoute'
import {bookstoreReturnKey} from './bookstoreRoute'
import {MyBooks} from './MyBooks'
import {bookstoreClient} from './client'

export function BookstoreEntry(){
  const [allowNewAccount,setAllowNewAccount]=useState(false)
  const [session,setSession]=useState<Session|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('')
  useEffect(()=>{
    document.title='My Books | AI Confidence Academy'
    const address=new URL(location.href);address.searchParams.set('view','bookstore');history.replaceState(null,'',address)
    let active=true
    supabase.auth.getSession().then(({data,error})=>{if(active){setSession(data.session);setLoading(false);if(error)setError('Please sign in again.')}}).catch(()=>{if(active){setLoading(false);setError('Please sign in again.')}})
    const {data}=supabase.auth.onAuthStateChange((_event,next)=>{if(active)setSession(next)})
    return()=>{active=false;data.subscription.unsubscribe()}
  },[])
  useEffect(()=>{
    let active=true
    if(!session&&!loading)bookstoreClient('').status().then(({salesEnabled})=>{if(active)setAllowNewAccount(salesEnabled===true)}).catch(()=>{if(active)setAllowNewAccount(false)})
    return()=>{active=false}
  },[session,loading])
  useEffect(()=>{if(session)try{localStorage.removeItem(bookstoreReturnKey)}catch{/* Navigation hint only. */}},[session])
  async function requestLink(email:string){
    try{localStorage.removeItem(controlCenterReturnKey);localStorage.setItem(bookstoreReturnKey,String(Date.now()+3600000))}catch{/* Sign-in remains supported. */}
    const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:allowNewAccount,emailRedirectTo:location.origin+'/learn/'}})
    if(error){try{localStorage.removeItem(bookstoreReturnKey)}catch{/* Optional hint. */}throw error}
  }
  async function signIn(email:string,password:string){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error}
  async function signOut(){const {error}=await supabase.auth.signOut();if(error)setError('Sign-out could not be completed. Please try again.');else{setSession(null);setError('')}}
  if(loading)return <div className="loading-screen" role="status">Opening your bookstore…</div>
  return <>{error&&<p role="alert" className="global-error">{error}</p>}{session?<MyBooks key={session.user.id} accessToken={session.access_token} userId={session.user.id} onSignOut={()=>void signOut()}/>:<SignIn purpose="bookstore" allowNewBookstoreAccount={allowNewAccount} onRequestLink={requestLink} onPasswordSignIn={signIn}/>}</>
}
