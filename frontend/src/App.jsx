import { useEffect, useState } from 'react'

const CATEGORIES = {
  income:["משכורת 1","משכורת 2","הכנסה צדדית","קצבת ילדים","עזרה ממשפחה","הכנסות מנכסים","אחר"],
  expense:["דיור","תקשורת","ביטוח ובריאות","רכב ותחבורה","חינוך וילדים","לבוש וטיפוח","סופר, מזון ופארם","פנאי ובילויים","מימון ובנקים","תרומות","אחרות / חריגות"],
  saving:["חשבון מסחר","קופת גמל להשקעה","קרן השתלמות","פוליסת חיסכון","קרן כספית","חיסכון לילדים","השקעה אחרת"]
}
const fmt = n => '₪' + Math.round(n||0).toLocaleString('he-IL')
const thisMonth = () => new Date().toISOString().slice(0,7)

export default function App(){
  const [token,setToken] = useState(localStorage.getItem('token')||'')
  const [email,setEmail] = useState(''); const [password,setPassword] = useState('')
  const [err,setErr] = useState(''); const [month,setMonth] = useState(thisMonth())
  const [txs,setTxs] = useState([]); const [summary,setSummary] = useState(null)
  const [form,setForm] = useState({type:'expense',category:CATEGORIES.expense[0],amount:'',note:'',date:new Date().toISOString().slice(0,10)})

  const api = async (path,opts={}) => {
    const r = await fetch('/api'+path,{...opts,headers:{...(opts.headers||{}),Authorization:'Bearer '+token}})
    if(r.status===401){ setToken(''); localStorage.removeItem('token') }
    if(!r.ok) throw new Error((await r.json().catch(()=>({}))).detail||'שגיאה')
    return r.json()
  }
  const load = async () => {
    if(!token) return
    setTxs(await api('/transactions?month='+month))
    setSummary(await api('/summary/'+month))
  }
  useEffect(()=>{ load().catch(e=>setErr(e.message)) },[token,month])

  const auth = async mode => {
    setErr('')
    try{
      let r
      if(mode==='register'){
        r = await fetch('/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({email,password})})
      } else {
        r = await fetch('/api/auth/login',{method:'POST',
          headers:{'Content-Type':'application/x-www-form-urlencoded'},
          body:new URLSearchParams({username:email,password})})
      }
      const data = await r.json().catch(()=>({detail:'שגיאת שרת, נסה שוב'}))
      if(!r.ok) throw new Error(data.detail||'שגיאה')
      localStorage.setItem('token',data.access_token); setToken(data.access_token)
    }catch(e){ setErr(e.message) }
  }

  if(!token) return (
    <div className="login panel">
      <h1>התקציב שלנו</h1><p>כניסה עם אימייל וסיסמה</p>
      <form onSubmit={e=>{e.preventDefault();auth('login')}}>
        <input type="email" placeholder="אימייל" value={email} onChange={e=>setEmail(e.target.value)} required/>
        <input type="password" placeholder="סיסמה, לפחות 8 תווים" value={password} onChange={e=>setPassword(e.target.value)} required/>
        <button className="primary">כניסה</button>
        <button type="button" onClick={()=>auth('register')}>משתמש חדש? הרשמה</button>
      </form>{err && <p className="err">{err}</p>}
    </div>)

  const addTx = async e => {
    e.preventDefault()
    await api('/transactions',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...form,amount:Number(form.amount)})})
    setForm({...form,amount:'',note:''}); load()
  }
  const upload = async (path,file) => {
    const fd = new FormData(); fd.append('file',file)
    const res = await api(path,{method:'POST',body:fd})
    if(res.status==='created') alert('נוספה תנועה: '+res.transaction.category+' '+fmt(res.transaction.amount))
    else if(res.message) alert(res.message)
    else alert('נוצרו '+res.created+' תנועות, דולגו '+res.skipped)
    load()
  }

  return (<>
    <header><h1>התקציב שלנו</h1>
      <div><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
      <button onClick={()=>{localStorage.removeItem('token');setToken('')}}>יציאה</button></div>
    </header>
    <main>
      {summary && <section className="cards">
        <div className="card income">הכנסות<strong>{fmt(summary.income)}</strong></div>
        <div className="card expense">הוצאות<strong>{fmt(summary.expense)}</strong></div>
        <div className="card saving">חיסכון והשקעות<strong>{fmt(summary.saving)}</strong></div>
        <div className="card balance">נשאר<strong>{fmt(summary.balance)}</strong>
          <small>שיעור חיסכון {summary.saving_rate}%</small></div>
      </section>}

      <section className="panel"><h2>הוספה מהירה</h2>
        <form onSubmit={addTx}>
          <select value={form.type} onChange={e=>setForm({...form,type:e.target.value,category:CATEGORIES[e.target.value][0]})}>
            <option value="expense">הוצאה</option><option value="income">הכנסה</option><option value="saving">חיסכון</option>
          </select>
          <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
            {CATEGORIES[form.type].map(c=><option key={c}>{c}</option>)}
          </select>
          <input type="number" min="0" step="0.01" placeholder="סכום ₪" value={form.amount}
                 onChange={e=>setForm({...form,amount:e.target.value})} required/>
          <input placeholder="הערה" value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/>
          <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required/>
          <button className="primary">הוסף</button>
        </form>
      </section>

      <section className="panel"><h2>ייבוא אוטומטי</h2>
        <p>דף פירוט בנק / כרטיס אשראי, PDF, CSV או Excel, המערכת מקטלגת לבד:</p>
        <input type="file" accept=".pdf,.csv,.xlsx,.xls,.txt,application/pdf,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={e=>e.target.files[0]&&upload('/import/bank-csv',e.target.files[0])}/>
        <p>חשבונית, תמונה או PDF:</p>
        <input type="file" onChange={e=>e.target.files[0]&&upload('/import/invoice',e.target.files[0])}/>
      </section>

      {summary && <section className="panel"><h2>הוצאות לפי קטגוריה</h2>
        {summary.by_category.map(([c,v])=>(
          <div key={c}><div className="bar-head"><span>{c}</span><strong>{fmt(v)}</strong></div>
          <div className="bar"><i style={{width:(summary.expense?v/summary.expense*100:0)+'%'}}/></div></div>))}
      </section>}

      <section className="panel"><h2>תנועות</h2>
        {txs.map(t=>(<div className="tx" key={t.id}>
          <div><strong>{t.category}</strong><small>{t.date}{t.note?' · '+t.note:''} · {t.source}</small></div>
          <div>{fmt(t.amount)} <button onClick={async()=>{await api('/transactions/'+t.id,{method:'DELETE'});load()}}>✕</button></div>
        </div>))}
      </section>
    </main></>)
}
