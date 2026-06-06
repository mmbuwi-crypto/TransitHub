import { useState, useEffect, useRef, useCallback } from "react";

// ── Theme & Constants ─────────────────────────────────────────
const T = {
  navy: "#080f1e", navyM: "#0c1829", navyL: "#122040",
  navyB: "#1a2d54", gold: "#c9a84c", goldL: "#e8c97a",
  goldP: "#f5e6c0", white: "#f0eeea", gray: "#7a8fa8",
  grayL: "#a8b9cc", success: "#3daa72", danger: "#d95555",
  info: "#4c9fd4", warn: "#e8a020",
};

// ── Mock Database ─────────────────────────────────────────────
const DB = {
  users: [
    { id:1, name:"Mbuwi Meshach", email:"meshach@mail.cm", role:"passenger", phone:"+237 677 000 002", avatar:"MM", rating:4.9, trips:24, joined:"Jan 2025", city:"Bafoussam", bio:"Regular commuter between Bafoussam and Douala.", verified:true },
    { id:2, name:"Kamga Paul", email:"kamga@mail.cm", role:"driver", phone:"+237 677 000 003", avatar:"KP", rating:4.8, trips:312, joined:"Mar 2024", city:"Bafoussam", bio:"Professional bus driver with 8 years experience.", verified:true, vehicle:"BA-3241-TH", company:"Touristique Express" },
    { id:3, name:"Ngo Marie", email:"marie@mail.cm", role:"passenger", phone:"+237 677 000 005", avatar:"NM", rating:4.7, trips:18, joined:"Feb 2025", city:"Douala", bio:"Frequent traveler, loves window seats!", verified:true },
    { id:4, name:"Fomba Eric", email:"eric@mail.cm", role:"driver", phone:"+237 677 000 006", avatar:"FE", rating:4.6, trips:198, joined:"Jun 2024", city:"Yaoundé", bio:"General Express senior driver.", verified:true, vehicle:"DL-9821-GE", company:"General Express" },
    { id:5, name:"System Admin", email:"admin@transithub.cm", role:"admin", phone:"+237 677 000 001", avatar:"SA", rating:5.0, trips:0, joined:"Jan 2024", city:"Bafoussam", bio:"TransitHub platform administrator.", verified:true },
    { id:6, name:"Touristique Express", email:"te@mail.cm", role:"agency", phone:"+237 222 333 444", avatar:"TE", rating:4.7, trips:0, joined:"Jan 2024", city:"Bafoussam", bio:"Cameroon's premier intercity bus service since 1998. Serving 12+ routes daily.", verified:true, routes:12, vehicles:8 },
    { id:7, name:"General Express", email:"ge@mail.cm", role:"agency", phone:"+237 222 555 666", avatar:"GE", rating:4.5, trips:0, joined:"Mar 2024", city:"Douala", bio:"Fast, reliable transport across major Cameroonian cities.", verified:true, routes:8, vehicles:5 },
    { id:8, name:"Amour Mezam Voyages", email:"amv@mail.cm", role:"agency", phone:"+237 233 360 120", avatar:"AM", rating:4.8, trips:0, joined:"Feb 2023", city:"Bamenda", bio:"Bamenda\'s most trusted intercity bus agency. Serving the North West Region since 2003.", verified:true, routes:9, vehicles:7 },
    { id:9, name:"Vatican Express Bamenda", email:"veb@mail.cm", role:"agency", phone:"+237 233 362 215", avatar:"VB", rating:4.6, trips:0, joined:"Jun 2023", city:"Bamenda", bio:"Northwest region specialists connecting Bamenda to all major Cameroonian cities.", verified:true, routes:6, vehicles:5 },
    { id:10, name:"Northwest Shuttle Co.", email:"nws@mail.cm", role:"agency", phone:"+237 677 480 901", avatar:"NW", rating:4.4, trips:0, joined:"Nov 2023", city:"Bamenda", bio:"Affordable shared taxis and minibuses within Bamenda and to Bafoussam, Douala and Yaoundé.", verified:true, routes:4, vehicles:10 },
    { id:11, name:"Bafut Road Express", email:"bre@mail.cm", role:"agency", phone:"+237 677 512 334", avatar:"BR", rating:4.3, trips:0, joined:"Jan 2024", city:"Bamenda", bio:"Local Bamenda specialist covering rural and intercity routes across the North West Region.", verified:false, routes:3, vehicles:4 },
    { id:12, name:"Nkwen Transit Lines", email:"ntl@mail.cm", role:"agency", phone:"+237 233 365 778", avatar:"NT", rating:4.5, trips:0, joined:"Apr 2024", city:"Bamenda", bio:"Modern fleet serving Bamenda-Yaoundé and Bamenda-Douala corridors with AC coaches.", verified:true, routes:5, vehicles:6 },
  ],
  messages: [
    { id:1, from:1, to:2, text:"Hello, is your 9AM bus still on schedule?", time:"09:05", date:"Today", read:true },
    { id:2, from:2, to:1, text:"Yes, we depart at 09:00 sharp. Please arrive 15 minutes early.", time:"09:08", date:"Today", read:true },
    { id:3, from:1, to:2, text:"Perfect, I'll be there. Thank you!", time:"09:10", date:"Today", read:false },
    { id:4, from:3, to:6, text:"Hi, do you have seats for the Douala to Yaoundé route on Friday?", time:"10:30", date:"Today", read:true },
    { id:5, from:6, to:3, text:"Yes! We have seats at 08:00, 12:00 and 16:00 on Friday. Would you like to book?", time:"10:35", date:"Today", read:false },
  ],
  schedules: [
    { id:1, from:"Bafoussam", to:"Douala", dep:"09:00", arr:"13:30", price:5500, seats:32, booked:28, plate:"BA-3241-TH", type:"bus", operator:"Touristique Express", driverId:2, status:"enroute", duration:"4h 30m" },
    { id:2, from:"Bafoussam", to:"Douala", dep:"11:30", arr:"15:45", price:5000, seats:65, booked:18, plate:"DL-9821-GE", type:"bus", operator:"General Express", driverId:4, status:"scheduled", duration:"4h 15m" },
    { id:3, from:"Bafoussam", to:"Douala", dep:"14:00", arr:"18:30", price:5200, seats:55, booked:5, plate:"YD-4401-VE", type:"bus", operator:"Vatican Express", driverId:2, status:"scheduled", duration:"4h 30m" },
    { id:4, from:"Douala", to:"Yaoundé", dep:"08:00", arr:"11:30", price:4500, seats:70, booked:60, plate:"BA-8801-GE", type:"bus", operator:"General Express", driverId:4, status:"scheduled", duration:"3h 30m" },
    { id:5, from:"Yaoundé", to:"Bamenda", dep:"07:00", arr:"13:00", price:6000, seats:45, booked:12, plate:"YD-1122-TX", type:"taxi", operator:"Shared Taxi", driverId:2, status:"scheduled", duration:"6h 00m" },
    { id:6, from:"Douala", to:"Buea", dep:"09:30", arr:"10:30", price:1800, seats:4, booked:2, plate:"DL-5501-TX", type:"taxi", operator:"Express Taxi", driverId:4, status:"scheduled", duration:"1h 00m" },
  ],
  bookings: [
    { id:1, ref:"TH-2026-7842", userId:1, scheduleId:1, seat:14, name:"Mbuwi Meshach", phone:"+237 677 000 002", amount:5500, status:"confirmed", paid:true, date:"2026-06-05" },
    { id:2, ref:"TH-2026-3391", userId:3, scheduleId:4, seat:7, name:"Ngo Marie", phone:"+237 677 000 005", amount:4500, status:"confirmed", paid:true, date:"2026-06-05" },
  ],
  routes: [
    { id:1, from:"Bafoussam", to:"Douala", km:260, agencies:3 },
    { id:2, from:"Douala", to:"Yaoundé", km:240, agencies:4 },
    { id:3, from:"Bafoussam", to:"Bamenda", km:110, agencies:2 },
    { id:4, from:"Yaoundé", to:"Buea", km:280, agencies:2 },
    { id:5, from:"Douala", to:"Buea", km:60, agencies:3 },
    { id:6, from:"Bafoussam", to:"Yaoundé", km:210, agencies:3 },
  ],
};

// ── Chatbot Brain ─────────────────────────────────────────────
const BOT_RESPONSES = {
  greet: ["Hello! 👋 I'm TransitBot, your smart travel assistant. How can I help you today?", "Hi there! I can help you search routes, track vehicles, manage bookings, or answer questions about TransitHub."],
  book: ["To book a trip, go to the **Search** tab, enter your origin, destination and date, then select an available vehicle. You'll choose your seat and confirm instantly!", "Booking is easy! 🎫 Head to Search → pick your route → select a seat → confirm. You'll get a reference code like TH-2026-XXXX."],
  track: ["You can track your journey using your booking reference code! Go to **Tracking** and enter your ref (e.g. TH-2026-7842). You'll see live status and vehicle location.", "To track: click Tracking in the menu, enter your booking reference, and get real-time updates on your vehicle's journey! 📍"],
  cancel: ["To cancel a booking, go to **My Bookings** in your profile and click Cancel next to the booking. Cancellations are free if made 2+ hours before departure.", "Cancellations are available in your profile under My Bookings. Please note our cancellation policy: free if 2+ hours before departure, 50% fee within 2 hours."],
  routes: ["We currently serve 12 routes across Cameroon including: Bafoussam↔Douala, Douala↔Yaoundé, Bafoussam↔Bamenda, Douala↔Buea, and more! Use Search to explore all routes. 🗺️"],
  price: ["Prices vary by route and operator:\n• Bafoussam→Douala: 5,000–7,000 XAF\n• Douala→Yaoundé: 4,500–5,500 XAF\n• Bafoussam→Bamenda: 2,500–3,500 XAF\nCheck Search for exact prices per schedule! 💰"],
  agency: ["We partner with trusted agencies:\n🚌 **Touristique Express** – 12 routes, top rated\n🚌 **General Express** – 8 routes, fast service\n🚌 **Vatican Express** – western routes specialist\nView all agencies in the **Agencies** tab!"],
  safety: ["Your safety is our priority! All our operators are:\n✅ Verified and licensed\n⭐ Passenger-rated\n🚌 Vehicles regularly inspected\n📍 Trips tracked in real time"],
  payment: ["We accept payment at the bus park for now. Digital payment (MTN MoMo, Orange Money) is coming soon! Your booking is guaranteed with your reference code. 💳"],
  help: ["I can help you with:\n• 🔍 Searching routes & schedules\n• 🎫 Booking & cancelling trips\n• 📍 Tracking your journey\n• 🏢 Finding agencies\n• 💰 Pricing information\n• 🔒 Account & safety\n\nJust ask me anything!"],
  default: ["I'm not sure about that one, but I'm always learning! Try asking about: booking, tracking, routes, agencies, prices, or cancellation. 😊", "Great question! For detailed help, try asking about specific topics like 'how to book', 'track my trip', or 'available routes'. 🤖"],
};

function getBotReply(msg) {
  const m = msg.toLowerCase();
  if (m.match(/\b(hi|hello|hey|good|morning|afternoon|evening)\b/)) return BOT_RESPONSES.greet[Math.floor(Math.random()*2)];
  if (m.match(/\b(book|reserve|seat|ticket|buy)\b/)) return BOT_RESPONSES.book[Math.floor(Math.random()*2)];
  if (m.match(/\b(track|where|location|status|live)\b/)) return BOT_RESPONSES.track[Math.floor(Math.random()*2)];
  if (m.match(/\b(cancel|refund|money back)\b/)) return BOT_RESPONSES.cancel[0];
  if (m.match(/\b(route|routes|destination|city|travel)\b/)) return BOT_RESPONSES.routes[0];
  if (m.match(/\b(price|cost|fare|how much|xaf|fee)\b/)) return BOT_RESPONSES.price[0];
  if (m.match(/\b(agency|agencies|company|operator|bus company)\b/)) return BOT_RESPONSES.agency[0];
  if (m.match(/\b(safe|safety|security|trust|verified)\b/)) return BOT_RESPONSES.safety[0];
  if (m.match(/\b(pay|payment|momo|orange money|mobile)\b/)) return BOT_RESPONSES.payment[0];
  if (m.match(/\b(help|assist|support|what can|features)\b/)) return BOT_RESPONSES.help[0];
  return BOT_RESPONSES.default[Math.floor(Math.random()*2)];
}

// ── Utility Components ────────────────────────────────────────
const Avatar = ({ text, size=36, color=T.gold }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", background:`${color}22`, border:`1.5px solid ${color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:size*0.33, color:color, flexShrink:0 }}>
    {text}
  </div>
);

const Badge = ({ children, color=T.gold, bg }) => (
  <span style={{ background: bg||`${color}18`, color, border:`1px solid ${color}33`, borderRadius:100, padding:"2px 10px", fontSize:11, fontWeight:700, letterSpacing:.5, textTransform:"uppercase" }}>
    {children}
  </span>
);

const Pill = ({ status }) => {
  const map = { confirmed:{c:T.success,l:"Confirmed"}, pending:{c:T.warn,l:"Pending"}, cancelled:{c:T.danger,l:"Cancelled"}, enroute:{c:T.info,l:"En Route"}, scheduled:{c:T.gold,l:"Scheduled"}, arrived:{c:T.success,l:"Arrived"} };
  const { c, l } = map[status] || { c:T.gray, l:status };
  return <Badge color={c}>{l}</Badge>;
};

const Btn = ({ children, onClick, variant="gold", full=false, sm=false, style={} }) => {
  const styles = {
    gold: { background:T.gold, color:T.navy },
    ghost: { background:"transparent", color:T.gold, border:`1.5px solid ${T.gold}44` },
    navy: { background:T.navyL, color:T.white, border:`1px solid ${T.white}10` },
    danger: { background:T.danger, color:"#fff" },
    success: { background:T.success, color:"#fff" },
  };
  return (
    <button onClick={onClick} style={{ ...styles[variant], padding: sm?"5px 14px":"9px 22px", borderRadius:8, fontWeight:700, fontSize: sm?12:14, cursor:"pointer", border:"none", display:"flex", alignItems:"center", gap:6, justifyContent:"center", width: full?"100%":"auto", transition:".2s", letterSpacing:.3, ...style }}>
      {children}
    </button>
  );
};

const Input = ({ label, value, onChange, placeholder, type="text", style={} }) => (
  <div style={{ marginBottom:14 }}>
    {label && <div style={{ fontSize:11, color:T.gray, marginBottom:5, fontWeight:700, letterSpacing:.5, textTransform:"uppercase" }}>{label}</div>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{ width:"100%", background:`${T.white}08`, border:`1.5px solid ${T.white}12`, borderRadius:8, padding:"9px 14px", color:T.white, fontSize:14, fontFamily:"inherit", outline:"none", boxSizing:"border-box", ...style }}
      onFocus={e=>e.target.style.borderColor=T.gold} onBlur={e=>e.target.style.borderColor=`${T.white}12`} />
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom:14 }}>
    {label && <div style={{ fontSize:11, color:T.gray, marginBottom:5, fontWeight:700, letterSpacing:.5, textTransform:"uppercase" }}>{label}</div>}
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{ width:"100%", background:T.navyM, border:`1.5px solid ${T.white}12`, borderRadius:8, padding:"9px 14px", color:T.white, fontSize:14, fontFamily:"inherit", outline:"none" }}>
      {options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
    </select>
  </div>
);

const Card = ({ children, style={}, ...props }) => (
  <div style={{ background:T.navyM, border:`1px solid ${T.white}08`, borderRadius:14, padding:20, ...style }} {...props}>
    {children}
  </div>
);

const Section = ({ title, action, children }) => (
  <div style={{ marginBottom:24 }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
      <div style={{ fontWeight:700, fontSize:16, color:T.white }}>{title}</div>
      {action}
    </div>
    {children}
  </div>
);

// ── Toast ─────────────────────────────────────────────────────
const Toast = ({ msg, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3500); return ()=>clearTimeout(t); }, []);
  return (
    <div style={{ position:"fixed", bottom:28, right:28, background:T.navyL, border:`1px solid ${T.gold}44`, borderRadius:12, padding:"14px 20px", zIndex:9999, maxWidth:320, boxShadow:"0 20px 60px rgba(0,0,0,.6)", animation:"slideUp .3s ease" }}>
      <div style={{ color:T.gold, fontWeight:700, fontSize:13, marginBottom:3 }}>{msg.title}</div>
      <div style={{ color:T.grayL, fontSize:12 }}>{msg.body}</div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [bookings, setBookings] = useState(DB.bookings);
  const [messages, setMessages] = useState(DB.messages);
  const [schedules] = useState(DB.schedules);
  const [modal, setModal] = useState(null);

  const showToast = (title, body) => setToast({ title, body });
  const nav = (p) => { setPage(p); window.scrollTo(0,0); };

  const login = (u) => { setUser(u); showToast("Welcome back!", `Signed in as ${u.name}`); nav("home"); };
  const logout = () => { setUser(null); showToast("Signed out", "See you next time!"); nav("home"); };

  const addBooking = (b) => {
    const nb = { ...b, id: bookings.length+1, ref:`TH-2026-${Math.floor(1000+Math.random()*9000)}`, userId:user?.id, status:"confirmed", paid:false, date:new Date().toISOString().split("T")[0] };
    setBookings(p=>[...p,nb]);
    return nb;
  };

  const sendMessage = (from, to, text) => {
    const nm = { id:messages.length+1, from, to, text, time: new Date().toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit"}), date:"Today", read:false };
    setMessages(p=>[...p,nm]);
    return nm;
  };

  const unreadCount = user ? messages.filter(m=>m.to===user.id && !m.read).length : 0;

  return (
    <div style={{ fontFamily:"'DM Sans', 'Segoe UI', sans-serif", background:T.navy, color:T.white, minHeight:"100vh" }}>

      {/* ── NAV ── */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:500, background:`${T.navy}f0`, backdropFilter:"blur(20px)", borderBottom:`1px solid ${T.white}08`, padding:0, height:64 }}>
        <div className="nav-inner">
          <div onClick={()=>nav("home")} style={{ fontFamily:"Fraunces, serif", fontSize:22, color:T.gold, cursor:"pointer", letterSpacing:.5 }}>
            Transit<span style={{ color:T.white }}>Hub</span>
          </div>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            {[["home","🏠","Home"],["search","🔍","Search"],["tracking","📍","Track"],["agencies","🏢","Agencies"],["messages","💬","Messages"],["payments","💳","Payments"],["notifications","🔔","Notifications"]].map(([p,icon,label])=>(
              <button key={p} onClick={()=>nav(p)} style={{ background: page===p?`${T.gold}18`:"transparent", color: page===p?T.gold:T.gray, border:`1px solid ${page===p?T.gold+"44":"transparent"}`, borderRadius:8, padding:"6px 14px", fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:5, position:"relative" }}>
                {icon} {label}
                {p==="messages" && unreadCount>0 && <span style={{ position:"absolute", top:-4, right:-4, background:T.danger, color:"#fff", borderRadius:"50%", width:16, height:16, fontSize:10, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{unreadCount}</span>}
              </button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {user ? (
              <>
                <button onClick={()=>nav("profile")} style={{ display:"flex", alignItems:"center", gap:8, background:`${T.gold}12`, border:`1px solid ${T.gold}33`, borderRadius:100, padding:"5px 14px 5px 6px", cursor:"pointer" }}>
                  <Avatar text={user.avatar} size={28} /><span style={{ fontSize:13, color:T.white, fontWeight:600 }}>{user.name.split(" ")[0]}</span>
                </button>
                <Btn variant="ghost" sm onClick={logout}>Sign Out</Btn>
              </>
            ) : (
              <><Btn variant="ghost" sm onClick={()=>nav("auth")}>Sign In</Btn><Btn sm onClick={()=>nav("auth")}>Get Started</Btn></>
            )}
          </div>
        </div>
      </nav>

      {/* ── PAGES ── */}
      <div className="page" style={{ animation:"fadeIn .35s ease" }}>
        <div className="app-container">
          {page==="home" && <HomePage nav={nav} user={user} schedules={schedules} showToast={showToast} />}
          {page==="search" && <SearchPage nav={nav} user={user} schedules={schedules} addBooking={addBooking} showToast={showToast} setModal={setModal} />}
          {page==="tracking" && <TrackingPage bookings={bookings} schedules={schedules} user={user} />}
          {page==="agencies" && <AgenciesPage nav={nav} user={user} sendMessage={sendMessage} showToast={showToast} setPage={nav} />}
          {page==="messages" && <MessagesPage user={user} messages={messages} sendMessage={sendMessage} nav={nav} />}
          {page==="payments" && <PaymentsPage user={user} showToast={showToast} />}
          {page==="notifications" && <NotificationsPage user={user} messages={messages} />}
          {page==="profile" && <ProfilePage user={user} bookings={bookings} setPage={nav} showToast={showToast} />}
          {page==="auth" && <AuthPage login={login} showToast={showToast} />}
          {page==="admin" && <AdminPage bookings={bookings} schedules={schedules} showToast={showToast} />}
        </div>
      </div>

      {/* ── CHATBOT FAB ── */}
      <div style={{ position:"fixed", bottom:24, right:24, zIndex:800 }}>
        {chatOpen && <ChatBot onClose={()=>setChatOpen(false)} user={user} nav={nav} />}
        <button onClick={()=>setChatOpen(p=>!p)} style={{ width:56, height:56, borderRadius:"50%", background:chatOpen?T.navyL:T.gold, color:chatOpen?T.gold:T.navy, border:`2px solid ${chatOpen?T.gold+"44":T.gold}`, fontSize:22, cursor:"pointer", boxShadow:"0 8px 32px rgba(0,0,0,.4)", display:"flex", alignItems:"center", justifyContent:"center", transition:".2s" }}>
          {chatOpen?"✕":"🤖"}
        </button>
      </div>

      {toast && <Toast msg={toast} onClose={()=>setToast(null)} />}
      <Footer />
    </div>
  );
}

function Footer(){
  return (
    <footer className="site-footer">
      <div>
        <div style={{ fontFamily:"Fraunces, serif", fontSize:18, color:T.gold }}>TransitHub</div>
        <div style={{ color:T.gray, marginTop:6, maxWidth:420, fontSize:13 }}>Connecting passengers, drivers, and agencies across Cameroon. Professional, reliable transport booking and tracking.</div>
      </div>
      <div className="links">
        <a href="#">About</a>
        <a href="#">Docs</a>
        <a href="#">Contact</a>
        <a href="#">Privacy</a>
      </div>
    </footer>
  );
}

// ══════════════════════════════════════════════════════════════
// HOME PAGE
// ══════════════════════════════════════════════════════════════
function HomePage({ nav, user, schedules, showToast }) {
  const [from, setFrom] = useState("Bafoussam");
  const [to, setTo] = useState("Douala");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const cities = ["Bafoussam","Douala","Yaoundé","Bamenda","Buea","Ngaoundéré"];

  return (
    <div>
      {/* Hero */}
      <div style={{ minHeight:"92vh", display:"flex", alignItems:"center", padding:"60px 40px 40px", maxWidth:1200, margin:"0 auto", gap:60 }}>
        <div style={{ flex:1 }}>
          <div style={{ display:"inline-block", background:`${T.gold}15`, color:T.gold, border:`1px solid ${T.gold}33`, borderRadius:100, padding:"4px 14px", fontSize:12, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:20 }}>
            🇨🇲 Cameroon's Smart Transport
          </div>
          <h1 style={{ fontFamily:"Fraunces, serif", fontSize:"clamp(2.5rem,5vw,4rem)", lineHeight:1.1, marginBottom:20 }}>
            Book. Track.<br/><span style={{ color:T.gold }}>Travel Smart.</span>
          </h1>
          <p style={{ color:T.grayL, fontSize:17, lineHeight:1.75, marginBottom:36, maxWidth:480 }}>
            Connecting passengers with trusted bus agencies and taxis across Cameroon. Reserve seats, track journeys, and message operators — all in one place.
          </p>
          <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
            <Btn onClick={()=>nav("search")} style={{ padding:"12px 28px", fontSize:15 }}>🔍 Find Transport</Btn>
            <Btn variant="ghost" onClick={()=>nav("tracking")} style={{ padding:"12px 28px", fontSize:15 }}>📍 Track My Trip</Btn>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginTop:48, maxWidth:420 }}>
            {[["12,400+","Trips Booked"],["48","Active Routes"],["320+","Vehicles"]].map(([n,l])=>(
              <div key={l} style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Fraunces, serif", fontSize:26, color:T.gold }}>{n}</div>
                <div style={{ fontSize:12, color:T.gray, marginTop:3, letterSpacing:.5 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Search Card */}
        <div style={{ width:380, background:T.navyM, border:`1px solid ${T.gold}25`, borderRadius:20, padding:28, boxShadow:"0 40px 100px rgba(0,0,0,.5)" }}>
          <div style={{ fontFamily:"Fraunces, serif", fontSize:18, color:T.gold, marginBottom:20 }}>Quick Search</div>
          <Select label="From" value={from} onChange={setFrom} options={cities} />
          <Select label="To" value={to} onChange={setTo} options={cities} />
          <Input label="Date" type="date" value={date} onChange={setDate} />
          <Select label="Type" value="all" onChange={()=>{}} options={[{value:"all",label:"All (Bus + Taxi)"},{value:"bus",label:"🚌 Bus Only"},{value:"taxi",label:"🚕 Taxi Only"}]} />
          <Btn full onClick={()=>nav("search")} style={{ marginTop:8 }}>Search Available Transport →</Btn>
          <div style={{ textAlign:"center", marginTop:14, fontSize:12, color:T.gray }}>
            {schedules.filter(s=>s.from===from&&s.to===to).length} trips available today
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth:1200, margin:"0 auto 80px", padding:"0 40px" }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <h2 style={{ fontFamily:"Fraunces, serif", fontSize:32, marginBottom:10 }}>Everything You Need</h2>
          <p style={{ color:T.gray, maxWidth:500, margin:"0 auto" }}>A complete transport platform built for passengers, drivers, and agencies</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
          {[
            ["🎫","Instant Booking","Reserve seats across all buses and taxis. Get a booking reference in seconds."],
            ["📍","Live Tracking","Real-time vehicle status updates so you always know where your bus is."],
            ["💬","Direct Messaging","Chat with drivers and agency staff before and during your journey."],
            ["🤖","AI Travel Bot","Our smart chatbot answers your questions 24/7, instantly."],
            ["🏢","Verified Agencies","All operators are verified, licensed, and passenger-rated."],
            ["👤","Full Profiles","Complete passenger and driver profiles with trip history and ratings."],
          ].map(([icon,title,desc])=>(
            <Card key={title} style={{ transition:".3s", cursor:"default" }}>
              <div style={{ fontSize:28, marginBottom:14 }}>{icon}</div>
              <div style={{ fontFamily:"Fraunces, serif", fontSize:16, marginBottom:8, color:T.white }}>{title}</div>
              <div style={{ color:T.gray, fontSize:13, lineHeight:1.65 }}>{desc}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Schedules */}
      <div style={{ maxWidth:1200, margin:"0 auto 80px", padding:"0 40px" }}>
        <Section title="🚌 Departing Today" action={<Btn sm onClick={()=>nav("search")}>View All</Btn>}>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {schedules.slice(0,4).map(s=>(
              <Card key={s.id} style={{ display:"flex", alignItems:"center", gap:20, padding:16 }}>
                <div style={{ fontSize:24 }}>{s.type==="bus"?"🚌":"🚕"}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:15 }}>{s.from} → {s.to}</div>
                  <div style={{ color:T.gray, fontSize:12, marginTop:3 }}>{s.operator} · {s.plate}</div>
                </div>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontFamily:"Fraunces, serif", fontSize:18, color:T.white }}>{s.dep}</div>
                  <div style={{ fontSize:11, color:T.gray }}>{s.duration}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontFamily:"Fraunces, serif", fontSize:18, color:T.gold }}>{s.price.toLocaleString()} XAF</div>
                  <div style={{ fontSize:11, color:T.gray }}>{s.seats-s.booked} seats left</div>
                </div>
                <Pill status={s.status} />
                <Btn sm onClick={()=>nav("search")}>Book</Btn>
              </Card>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// SEARCH PAGE
// ══════════════════════════════════════════════════════════════
function SearchPage({ nav, user, schedules, addBooking, showToast, setModal }) {
  const cities = ["Bafoussam","Douala","Yaoundé","Bamenda","Buea","Ngaoundéré"];
  const [from, setFrom] = useState("Bafoussam");
  const [to, setTo] = useState("Douala");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [type, setType] = useState("all");
  const [results, setResults] = useState(schedules);
  const [selected, setSelected] = useState(null);
  const [seatMap, setSeatMap] = useState({});
  const [chosenSeat, setChosenSeat] = useState(null);
  const [step, setStep] = useState("list"); // list | seats | confirm | done
  const [bookingRef, setBookingRef] = useState(null);
  const [paxName, setPaxName] = useState(user?.name||"");
  const [paxPhone, setPaxPhone] = useState(user?.phone||"");

  const search = () => {
    let r = schedules.filter(s=>s.from===from && s.to===to);
    if(type!=="all") r = r.filter(s=>s.type===type);
    setResults(r);
    setSelected(null); setStep("list"); setChosenSeat(null);
  };

  useEffect(() => { search(); }, []);

  const pickVehicle = (s) => {
    setSelected(s);
    const taken = [3,7,11,15,s.booked].slice(0,s.booked);
    setSeatMap(taken);
    setChosenSeat(null);
    setStep("seats");
  };

  const confirmBooking = () => {
    if(!user){ showToast("Sign In Required","Please sign in to book a trip."); nav("auth"); return; }
    if(!chosenSeat){ showToast("Select a Seat","Please pick a seat first."); return; }
    setStep("confirm");
  };

  const finalBook = () => {
    const nb = addBooking({ scheduleId:selected.id, seat:chosenSeat, name:paxName, phone:paxPhone, amount:selected.price });
    setBookingRef(nb.ref);
    setStep("done");
    showToast("Booking Confirmed! 🎉", `Reference: ${nb.ref}`);
  };

  const takenSeats = new Set([3,7,11,15,18,22].slice(0, selected?.booked||0));

  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>
      {/* Search Bar */}
      <Card style={{ marginBottom:24 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr auto", gap:14, alignItems:"end" }}>
          <Select label="From" value={from} onChange={setFrom} options={cities} />
          <Select label="To" value={to} onChange={setTo} options={cities} />
          <Input label="Date" type="date" value={date} onChange={setDate} />
          <Select label="Type" value={type} onChange={setType} options={[{value:"all",label:"All"},{value:"bus",label:"🚌 Bus"},{value:"taxi",label:"🚕 Taxi"}]} />
          <Btn onClick={search} style={{ height:40, whiteSpace:"nowrap" }}>Search</Btn>
        </div>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:20, alignItems:"start" }}>
        {/* Results */}
        <div>
          {step==="list" && (
            <>
              <div style={{ fontSize:13, color:T.gray, marginBottom:14 }}>{results.length} result{results.length!==1?"s":""} for <b style={{ color:T.white }}>{from} → {to}</b></div>
              {results.length===0 && (
                <Card style={{ textAlign:"center", padding:60 }}>
                  <div style={{ fontSize:40, marginBottom:12, opacity:.3 }}>🚌</div>
                  <div style={{ color:T.gray }}>No trips found for this route and date.</div>
                  <Btn sm onClick={()=>{ setFrom("Bafoussam"); setTo("Douala"); search(); }} style={{ margin:"16px auto 0" }}>Try Bafoussam → Douala</Btn>
                </Card>
              )}
              {results.map(s=>(
                <Card key={s.id} onClick={()=>pickVehicle(s)} style={{ marginBottom:12, cursor:"pointer", border:`1.5px solid ${selected?.id===s.id?T.gold+"66":T.white+"08"}`, transition:".2s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ fontSize:22 }}>{s.type==="bus"?"🚌":"🚕"}</div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:15 }}>{s.operator}</div>
                        <div style={{ fontSize:12, color:T.gray, marginTop:2 }}>{s.plate}</div>
                      </div>
                    </div>
                    <Pill status={s.status} />
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:20, marginBottom:12 }}>
                    <div><div style={{ fontFamily:"Fraunces, serif", fontSize:22 }}>{s.dep}</div><div style={{ fontSize:11, color:T.gray }}>{s.from}</div></div>
                    <div style={{ flex:1, textAlign:"center" }}>
                      <div style={{ height:1, background:`${T.white}15`, position:"relative", margin:"0 12px" }}><span style={{ position:"absolute", right:-6, top:-7, color:T.gold, fontSize:12 }}>▶</span></div>
                      <div style={{ fontSize:11, color:T.gray, marginTop:4 }}>{s.duration}</div>
                    </div>
                    <div style={{ textAlign:"right" }}><div style={{ fontFamily:"Fraunces, serif", fontSize:22 }}>{s.arr}</div><div style={{ fontSize:11, color:T.gray }}>{s.to}</div></div>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:12, borderTop:`1px solid ${T.white}06` }}>
                    <div style={{ fontSize:12, color:T.gray }}>💺 {s.seats-s.booked} of {s.seats} available</div>
                    <div style={{ fontFamily:"Fraunces, serif", fontSize:20, color:T.gold }}>{s.price.toLocaleString()} XAF</div>
                  </div>
                </Card>
              ))}
            </>
          )}

          {step==="seats" && selected && (
            <Card>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
                <Btn sm variant="ghost" onClick={()=>setStep("list")}>← Back</Btn>
                <div style={{ fontFamily:"Fraunces, serif", fontSize:16 }}>Choose Your Seat</div>
              </div>
              <div style={{ fontSize:12, color:T.gray, marginBottom:14 }}>{selected.operator} · {selected.from} → {selected.to} · {selected.dep}</div>

              {/* Seat Legend */}
              <div style={{ display:"flex", gap:20, marginBottom:16, fontSize:12 }}>
                {[["Available",`${T.white}10`,T.gray],["Selected",T.gold,T.navy],["Taken",`${T.white}04`,`${T.white}20`]].map(([l,bg,c])=>(
                  <div key={l} style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ width:20, height:20, borderRadius:4, background:bg, border:`1px solid ${T.white}15`, color:c, fontSize:10, display:"flex", alignItems:"center", justifyContent:"center" }}>S</div>
                    <span style={{ color:T.gray }}>{l}</span>
                  </div>
                ))}
              </div>

              {/* Driver area */}
              <div style={{ background:`${T.white}05`, borderRadius:8, padding:"8px 12px", fontSize:12, color:T.gray, marginBottom:16, textAlign:"center" }}>🚌 Front of Vehicle — Driver Cabin</div>

              <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:6 }}>
                {Array.from({length:selected.seats},(_,i)=>{
                  const n=i+1, taken=takenSeats.has(n), sel=chosenSeat===n;
                  return (
                    <button key={n} disabled={taken} onClick={()=>setChosenSeat(n)}
                      style={{ padding:"10px 4px", borderRadius:6, border:`1.5px solid ${sel?T.gold:taken?`${T.white}08`:`${T.white}15`}`, background:sel?T.gold:taken?`${T.white}04`:`${T.white}06`, color:sel?T.navy:taken?`${T.white}20`:T.gray, fontSize:11, fontWeight:700, cursor:taken?"not-allowed":"pointer", transition:".15s" }}>
                      {n}
                    </button>
                  );
                })}
              </div>
              <div style={{ marginTop:20, fontSize:13, color:T.gray }}>
                {chosenSeat ? <span>✅ Seat <b style={{ color:T.gold }}>{chosenSeat}</b> selected</span> : "Click a seat to select it"}
              </div>
              <Btn full onClick={confirmBooking} style={{ marginTop:20 }}>Continue to Confirm →</Btn>
            </Card>
          )}

          {step==="confirm" && selected && (
            <Card>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
                <Btn sm variant="ghost" onClick={()=>setStep("seats")}>← Back</Btn>
                <div style={{ fontFamily:"Fraunces, serif", fontSize:16 }}>Confirm Booking</div>
              </div>
              <div style={{ background:`${T.gold}08`, border:`1px solid ${T.gold}25`, borderRadius:10, padding:16, marginBottom:20 }}>
                <div style={{ fontWeight:700, marginBottom:10 }}>{selected.operator} — {selected.from} → {selected.to}</div>
                {[["Departure",selected.dep],["Arrival",selected.arr],["Plate",selected.plate],["Seat",`Seat ${chosenSeat}`],["Duration",selected.duration]].map(([k,v])=>(
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"4px 0", fontSize:13, borderBottom:`1px solid ${T.white}06` }}>
                    <span style={{ color:T.gray }}>{k}</span><span style={{ fontWeight:600 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0 0", fontSize:16 }}>
                  <span style={{ fontWeight:700 }}>Total</span><span style={{ fontFamily:"Fraunces, serif", color:T.gold, fontSize:20 }}>{selected.price.toLocaleString()} XAF</span>
                </div>
              </div>
              <Input label="Passenger Name" value={paxName} onChange={setPaxName} placeholder="Full name" />
              <Input label="Phone Number" value={paxPhone} onChange={setPaxPhone} placeholder="+237 6XX XXX XXX" />
              <div style={{ fontSize:12, color:T.gray, marginBottom:16 }}>Payment is collected at the bus park. Your booking is guaranteed with your reference code.</div>
              <Btn full onClick={finalBook}>✅ Confirm & Get Reference</Btn>
            </Card>
          )}

          {step==="done" && (
            <Card style={{ textAlign:"center", padding:40 }}>
              <div style={{ fontSize:60, marginBottom:16 }}>🎉</div>
              <div style={{ fontFamily:"Fraunces, serif", fontSize:22, marginBottom:8 }}>Booking Confirmed!</div>
              <p style={{ color:T.gray, marginBottom:24 }}>Your seat is reserved. Save your reference code:</p>
              <div style={{ background:`${T.gold}10`, border:`1px solid ${T.gold}33`, borderRadius:12, padding:20, marginBottom:24 }}>
                <div style={{ fontSize:11, color:T.gray, letterSpacing:1, marginBottom:6 }}>BOOKING REFERENCE</div>
                <div style={{ fontFamily:"Fraunces, serif", fontSize:28, color:T.gold, letterSpacing:4 }}>{bookingRef}</div>
              </div>
              <div style={{ display:"flex", gap:12, justifyContent:"center" }}>
                <Btn variant="ghost" onClick={()=>setStep("list")}>New Search</Btn>
                <Btn onClick={()=>nav("tracking")}>📍 Track My Trip</Btn>
              </div>
            </Card>
          )}
        </div>

        {/* Summary Panel */}
        <div style={{ position:"sticky", top:80 }}>
          <Card>
            <div style={{ fontFamily:"Fraunces, serif", fontSize:15, color:T.gold, marginBottom:16, paddingBottom:12, borderBottom:`1px solid ${T.white}08` }}>
              📋 Trip Summary
            </div>
            {selected ? (
              <>
                <div style={{ fontSize:14, fontWeight:700, marginBottom:10 }}>{selected.operator}</div>
                {[["Route",`${selected.from} → ${selected.to}`],["Departs",selected.dep],["Arrives",selected.arr],["Duration",selected.duration],["Vehicle",selected.plate],["Seats Left",`${selected.seats-selected.booked}`],["Seat",chosenSeat?`Seat ${chosenSeat}`:"Not selected"]].map(([k,v])=>(
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", fontSize:13, borderBottom:`1px solid ${T.white}05` }}>
                    <span style={{ color:T.gray }}>{k}</span><span style={{ fontWeight:600, color:k==="Seat"&&chosenSeat?T.gold:T.white }}>{v}</span>
                  </div>
                ))}
                <div style={{ display:"flex", justifyContent:"space-between", padding:"12px 0 0", fontSize:16 }}>
                  <span style={{ fontWeight:700 }}>Total</span>
                  <span style={{ fontFamily:"Fraunces, serif", color:T.gold, fontSize:20 }}>{selected.price.toLocaleString()} XAF</span>
                </div>
              </>
            ) : (
              <div style={{ color:T.gray, fontSize:13, textAlign:"center", padding:"20px 0" }}>Select a vehicle to see details</div>
            )}
          </Card>

          <Card style={{ marginTop:16 }}>
            <div style={{ fontSize:12, color:T.gray, marginBottom:10, fontWeight:700, letterSpacing:.5, textTransform:"uppercase" }}>Cancellation Policy</div>
            <div style={{ fontSize:12, color:T.grayL, lineHeight:1.7 }}>✅ Free if 2+ hours before departure<br/>⚠️ 50% fee within 2 hours<br/>❌ No refund after departure</div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// TRACKING PAGE
// ══════════════════════════════════════════════════════════════
function TrackingPage({ bookings, schedules, user }) {
  const [ref, setRef] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const demos = { "TH-2026-7842": bookings[0], "TH-2026-3391": bookings[1] };

  const track = () => {
    setError("");
    const b = bookings.find(b=>b.ref===ref) || demos[ref];
    if (!b) { setError("Booking not found. Check your reference code."); setResult(null); return; }
    const s = schedules.find(s=>s.id===b.scheduleId);
    setResult({ booking:b, schedule:s });
  };

  const steps = result ? [
    { label:"Booking Confirmed", desc:"Your seat is reserved", done:true, icon:"✓" },
    { label:"Vehicle Preparing", desc:`${result.schedule?.from} Motor Park`, done:true, icon:"✓" },
    { label:"Departed", desc:`Left ${result.schedule?.from} at ${result.schedule?.dep}`, done:result.schedule?.status==="enroute"||result.schedule?.status==="arrived", icon:"✓" },
    { label:"In Transit", desc:`Travelling to ${result.schedule?.to}`, active:result.schedule?.status==="enroute", done:result.schedule?.status==="arrived", icon:"🚌" },
    { label:"Arrived", desc:`Reached ${result.schedule?.to}`, done:result.schedule?.status==="arrived", icon:"🏁" },
  ] : [];

  return (
    <div style={{ maxWidth:780, margin:"0 auto", padding:"32px 24px" }}>
      <div style={{ fontFamily:"Fraunces, serif", fontSize:28, marginBottom:6 }}>Track Your Journey</div>
      <p style={{ color:T.gray, marginBottom:28 }}>Enter your booking reference for real-time status</p>

      <Card style={{ marginBottom:24 }}>
        <div style={{ fontFamily:"Fraunces, serif", fontSize:16, color:T.gold, marginBottom:16 }}>🔍 Enter Booking Reference</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:12, alignItems:"end" }}>
          <Input label="Booking Reference" value={ref} onChange={setRef} placeholder="e.g. TH-2026-7842" style={{ letterSpacing:2, fontSize:16 }} />
          <Btn onClick={track} style={{ height:40 }}>Track Now</Btn>
        </div>
        <div style={{ display:"flex", gap:10, marginTop:8, flexWrap:"wrap" }}>
          <span style={{ fontSize:12, color:T.gray }}>Demo:</span>
          {["TH-2026-7842","TH-2026-3391"].map(r=>(
            <span key={r} onClick={()=>{ setRef(r); }} style={{ fontSize:12, color:T.gold, cursor:"pointer", textDecoration:"underline" }}>{r}</span>
          ))}
        </div>
        {error && <div style={{ color:T.danger, fontSize:13, marginTop:10 }}>⚠️ {error}</div>}
      </Card>

      {result && (
        <Card style={{ animation:"fadeIn .35s ease" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20, flexWrap:"wrap", gap:12 }}>
            <div>
              <div style={{ fontSize:11, color:T.gray, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Reference</div>
              <div style={{ fontFamily:"Fraunces, serif", fontSize:22, color:T.gold, letterSpacing:3 }}>{result.booking.ref}</div>
            </div>
            <Pill status={result.schedule?.status} />
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:24 }}>
            {[["Route",`${result.schedule?.from} → ${result.schedule?.to}`],["Vehicle",`${result.schedule?.operator} · ${result.schedule?.plate}`],["Departure",`${result.schedule?.dep} · Today`],["Seat",`Seat ${result.booking.seat}`],["Passenger",result.booking.name],["Amount",`${result.booking.amount?.toLocaleString()} XAF`]].map(([k,v])=>(
              <div key={k}>
                <div style={{ fontSize:11, color:T.gray, textTransform:"uppercase", letterSpacing:.5, marginBottom:3 }}>{k}</div>
                <div style={{ fontWeight:600, fontSize:14 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Map visual */}
          <div style={{ background:`${T.white}04`, border:`1px solid ${T.white}08`, borderRadius:12, height:160, position:"relative", overflow:"hidden", marginBottom:24 }}>
            <div style={{ position:"absolute", inset:0, backgroundImage:`linear-gradient(${T.gold}08 1px,transparent 1px),linear-gradient(90deg,${T.gold}08 1px,transparent 1px)`, backgroundSize:"28px 28px" }} />
            <div style={{ position:"absolute", top:"50%", left:"14%", right:"14%", height:2, background:`linear-gradient(90deg,${T.success},${T.gold}44)`, transform:"translateY(-50%)" }} />
            <div style={{ position:"absolute", top:"50%", left:"14%", width:12, height:12, background:T.success, borderRadius:"50%", transform:"translate(-50%,-50%)", border:`2px solid ${T.navy}` }} />
            <div style={{ position:"absolute", top:"50%", right:"14%", width:12, height:12, background:T.danger, borderRadius:"50%", transform:"translate(50%,-50%)", border:`2px solid ${T.navy}` }} />
            <div style={{ position:"absolute", top:"50%", left:`${result.schedule?.status==="enroute"?"46%":result.schedule?.status==="arrived"?"84%":"14%"}`, transform:"translate(-50%,-60%)", fontSize:22, transition:"left 1s ease", animation:"vehicleMove 3s ease-in-out infinite" }}>
              {result.schedule?.type==="bus"?"🚌":"🚕"}
            </div>
            <div style={{ position:"absolute", bottom:10, left:"10%", fontSize:11, color:T.gray }}>{result.schedule?.from}</div>
            <div style={{ position:"absolute", bottom:10, right:"10%", fontSize:11, color:T.gray }}>{result.schedule?.to}</div>
            <style>{`@keyframes vehicleMove{0%,100%{margin-left:0}50%{margin-left:${result.schedule?.status==="enroute"?"8px":"0"}}}`}</style>
          </div>

          {/* Steps */}
          <div>
            {steps.map((s,i)=>(
              <div key={i} style={{ display:"flex", gap:16, paddingBottom:i<steps.length-1?16:0, position:"relative" }}>
                {i<steps.length-1 && <div style={{ position:"absolute", left:17, top:36, bottom:0, width:2, background:s.done?`${T.gold}40`:`${T.white}08` }} />}
                <div style={{ width:34, height:34, borderRadius:"50%", background:s.done?T.gold:s.active?`${T.gold}20`:`${T.white}06`, color:s.done?T.navy:s.active?T.gold:T.gray, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, flexShrink:0, border:`2px solid ${s.done?T.gold:s.active?T.gold:`${T.white}12`}`, boxShadow:s.active?`0 0 0 4px ${T.gold}18`:undefined }}>
                  {s.icon}
                </div>
                <div style={{ paddingTop:6 }}>
                  <div style={{ fontWeight:600, fontSize:14, color:s.done||s.active?T.white:T.gray }}>{s.label}</div>
                  <div style={{ fontSize:12, color:T.gray, marginTop:2 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {user && (
        <div style={{ marginTop:24 }}>
          <div style={{ fontWeight:700, marginBottom:12 }}>My Bookings</div>
          {bookings.filter(b=>b.userId===user.id).map(b=>{
            const s=schedules.find(s=>s.id===b.scheduleId);
            return (
              <Card key={b.id} style={{ marginBottom:10, display:"flex", alignItems:"center", gap:16 }}>
                <div style={{ fontSize:22 }}>🎫</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:14 }}>{s?.from} → {s?.to}</div>
                  <div style={{ fontSize:12, color:T.gray }}>{b.ref} · Seat {b.seat} · {s?.dep}</div>
                </div>
                <Pill status={b.status} />
                <Btn sm onClick={()=>{ setRef(b.ref); track(); }}>Track</Btn>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// AGENCIES PAGE
// ══════════════════════════════════════════════════════════════
function AgenciesPage({ nav, user, sendMessage, showToast, setPage }) {
  const [selected, setSelected] = useState(null);
  const agencies = DB.users.filter(u=>u.role==="agency"||u.role==="driver");

  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>
      <div style={{ fontFamily:"Fraunces, serif", fontSize:28, marginBottom:6 }}>Transport Agencies & Operators</div>
      <p style={{ color:T.gray, marginBottom:28 }}>Browse verified agencies, view their routes, and message them directly</p>

      <div style={{ display:"grid", gridTemplateColumns: selected?"1fr 380px":"repeat(2,1fr)", gap:20, alignItems:"start" }}>
        <div>
          {agencies.map(a=>(
            <Card key={a.id} onClick={()=>setSelected(a)} style={{ marginBottom:14, cursor:"pointer", border:`1.5px solid ${selected?.id===a.id?T.gold+"55":T.white+"08"}`, transition:".2s" }}>
              <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
                <Avatar text={a.avatar} size={52} color={a.role==="agency"?T.gold:T.info} />
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                    <div style={{ fontWeight:700, fontSize:15 }}>{a.name}</div>
                    {a.verified && <span style={{ fontSize:14 }}>✅</span>}
                    <Badge color={a.role==="agency"?T.gold:T.info}>{a.role==="agency"?"Agency":"Driver"}</Badge>
                  </div>
                  <div style={{ fontSize:13, color:T.gray, marginBottom:8 }}>{a.bio}</div>
                  <div style={{ display:"flex", gap:16, fontSize:12, color:T.grayL }}>
                    <span>⭐ {a.rating}</span>
                    <span>📍 {a.city}</span>
                    {a.routes && <span>🗺️ {a.routes} routes</span>}
                    {a.vehicles && <span>🚌 {a.vehicles} vehicles</span>}
                    {a.trips>0 && <span>🛣️ {a.trips} trips</span>}
                  </div>
                </div>
                <Btn sm onClick={e=>{e.stopPropagation();setSelected(a);}}>View</Btn>
              </div>
            </Card>
          ))}
        </div>

        {selected && (
          <div style={{ position:"sticky", top:80, animation:"fadeIn .2s ease" }}>
            <Card>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
                <div style={{ fontFamily:"Fraunces, serif", fontSize:15, color:T.gold }}>Agency Profile</div>
                <button onClick={()=>setSelected(null)} style={{ background:"none", border:"none", color:T.gray, cursor:"pointer", fontSize:18 }}>✕</button>
              </div>
              <div style={{ textAlign:"center", marginBottom:20 }}>
                <Avatar text={selected.avatar} size={64} color={selected.role==="agency"?T.gold:T.info} />
                <div style={{ fontWeight:700, fontSize:17, marginTop:12 }}>{selected.name}</div>
                {selected.verified && <div style={{ color:T.success, fontSize:12, marginTop:4 }}>✅ Verified Operator</div>}
                <div style={{ color:T.gray, fontSize:12, marginTop:4 }}>{selected.city}</div>
              </div>
              <div style={{ fontSize:13, color:T.grayL, lineHeight:1.65, marginBottom:16, textAlign:"center" }}>{selected.bio}</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20 }}>
                {[["⭐",selected.rating,"Rating"],["📞",selected.phone,"Phone"],[selected.routes?"🗺️":"🛣️",selected.routes||selected.trips,selected.routes?"Routes":"Trips"],["📅",selected.joined,"Member Since"]].map(([icon,val,label])=>(
                  <div key={label} style={{ background:`${T.white}05`, borderRadius:8, padding:"10px 12px", textAlign:"center" }}>
                    <div style={{ fontSize:16 }}>{icon}</div>
                    <div style={{ fontWeight:700, fontSize:14, color:T.white, margin:"4px 0" }}>{val}</div>
                    <div style={{ fontSize:11, color:T.gray }}>{label}</div>
                  </div>
                ))}
              </div>
              <Btn full onClick={()=>{
                if(!user){ showToast("Sign In Required","Please sign in to send messages."); setPage("auth"); return; }
                sendMessage(user.id, selected.id, `Hi ${selected.name}, I'd like to inquire about your transport services.`);
                showToast("Message Sent!",`Your message was sent to ${selected.name}`);
                setPage("messages");
              }} style={{ marginBottom:10 }}>💬 Message {selected.name}</Btn>
              <Btn full variant="ghost" onClick={()=>setPage("search")}>🔍 Search Their Routes</Btn>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// MESSAGES PAGE
// ══════════════════════════════════════════════════════════════
function MessagesPage({ user, messages, sendMessage, nav }) {
  const [activeConv, setActiveConv] = useState(null);
  const [text, setText] = useState("");
  const msgEndRef = useRef(null);

  if (!user) return (
    <div style={{ maxWidth:500, margin:"120px auto", textAlign:"center", padding:"0 24px" }}>
      <div style={{ fontSize:60, marginBottom:16, opacity:.3 }}>💬</div>
      <div style={{ fontFamily:"Fraunces, serif", fontSize:22, marginBottom:8 }}>Sign In to Message</div>
      <p style={{ color:T.gray, marginBottom:24 }}>Connect with drivers and agencies through direct messaging</p>
      <Btn onClick={()=>nav("auth")}>Sign In</Btn>
    </div>
  );

  // Build conversation list
  const convPeople = [...new Set(messages.filter(m=>m.from===user.id||m.to===user.id).map(m=>m.from===user.id?m.to:m.from))];
  const convs = convPeople.map(pid=>{
    const person = DB.users.find(u=>u.id===pid);
    const msgs = messages.filter(m=>(m.from===user.id&&m.to===pid)||(m.from===pid&&m.to===user.id));
    const last = msgs[msgs.length-1];
    const unread = msgs.filter(m=>m.to===user.id&&!m.read).length;
    return { person, msgs, last, unread };
  });

  const currentMsgs = activeConv ? messages.filter(m=>(m.from===user.id&&m.to===activeConv.id)||(m.from===activeConv.id&&m.to===user.id)) : [];

  useEffect(() => { msgEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [currentMsgs.length]);

  const send = () => {
    if(!text.trim()||!activeConv) return;
    sendMessage(user.id, activeConv.id, text.trim());
    setText("");
  };

  return (
    <div style={{ maxWidth:1000, margin:"0 auto", padding:"24px", height:"calc(100vh - 80px)", display:"flex", flexDirection:"column" }}>
      <div style={{ fontFamily:"Fraunces, serif", fontSize:24, marginBottom:20 }}>💬 Messages</div>
      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:16, flex:1, overflow:"hidden" }}>
        {/* Conversation List */}
        <Card style={{ overflow:"auto", padding:12 }}>
          <div style={{ fontSize:11, color:T.gray, fontWeight:700, letterSpacing:.5, textTransform:"uppercase", marginBottom:12, padding:"0 4px" }}>Conversations</div>
          {convs.length===0 && <div style={{ color:T.gray, fontSize:13, textAlign:"center", padding:"20px 0" }}>No messages yet</div>}
          {convs.map(c=>(
            <div key={c.person?.id} onClick={()=>setActiveConv(c.person)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 8px", borderRadius:10, cursor:"pointer", background:activeConv?.id===c.person?.id?`${T.gold}12`:"transparent", border:`1px solid ${activeConv?.id===c.person?.id?T.gold+"33":"transparent"}`, marginBottom:4, transition:".15s" }}>
              <Avatar text={c.person?.avatar} size={38} color={c.person?.role==="agency"?T.gold:T.info} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:13 }}>{c.person?.name}</div>
                <div style={{ fontSize:11, color:T.gray, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.last?.text}</div>
              </div>
              {c.unread>0 && <div style={{ background:T.danger, color:"#fff", borderRadius:"50%", width:18, height:18, fontSize:10, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{c.unread}</div>}
            </div>
          ))}

          {/* Start new conversation */}
          <div style={{ marginTop:16, paddingTop:12, borderTop:`1px solid ${T.white}08` }}>
            <div style={{ fontSize:11, color:T.gray, fontWeight:700, letterSpacing:.5, textTransform:"uppercase", marginBottom:8 }}>Message Someone</div>
            {DB.users.filter(u=>u.id!==user.id&&(u.role==="agency"||u.role==="driver")).map(u=>(
              <div key={u.id} onClick={()=>setActiveConv(u)} style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 8px", borderRadius:8, cursor:"pointer", marginBottom:2 }}>
                <Avatar text={u.avatar} size={28} color={u.role==="agency"?T.gold:T.info} />
                <div style={{ fontSize:12, color:T.grayL }}>{u.name}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Chat Window */}
        {activeConv ? (
          <div style={{ display:"flex", flexDirection:"column", overflow:"hidden" }}>
            <Card style={{ padding:"14px 18px", marginBottom:12, display:"flex", alignItems:"center", gap:12 }}>
              <Avatar text={activeConv.avatar} size={36} color={activeConv.role==="agency"?T.gold:T.info} />
              <div>
                <div style={{ fontWeight:700 }}>{activeConv.name}</div>
                <div style={{ fontSize:12, color:activeConv.role==="driver"?T.info:T.gold }}>{activeConv.role} · {activeConv.city}</div>
              </div>
              {activeConv.phone && <div style={{ marginLeft:"auto", fontSize:12, color:T.gray }}>📞 {activeConv.phone}</div>}
            </Card>

            <Card style={{ flex:1, overflow:"auto", display:"flex", flexDirection:"column", gap:10, padding:16, marginBottom:12 }}>
              {currentMsgs.length===0 && (
                <div style={{ textAlign:"center", color:T.gray, fontSize:13, margin:"auto 0" }}>
                  Start a conversation with {activeConv.name}
                </div>
              )}
              {currentMsgs.map(m=>{
                const mine = m.from===user.id;
                return (
                  <div key={m.id} style={{ display:"flex", flexDirection:mine?"row-reverse":"row", gap:8, alignItems:"flex-end" }}>
                    {!mine && <Avatar text={activeConv.avatar} size={28} color={activeConv.role==="agency"?T.gold:T.info} />}
                    <div style={{ maxWidth:"72%" }}>
                      <div style={{ background:mine?T.gold:T.navyL, color:mine?T.navy:T.white, padding:"10px 14px", borderRadius:mine?"14px 14px 4px 14px":"14px 14px 14px 4px", fontSize:13, lineHeight:1.5, border:mine?"none":`1px solid ${T.white}10` }}>
                        {m.text}
                      </div>
                      <div style={{ fontSize:10, color:T.gray, marginTop:3, textAlign:mine?"right":"left" }}>{m.time}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={msgEndRef} />
            </Card>

            <div style={{ display:"flex", gap:10 }}>
              <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder={`Message ${activeConv.name}...`}
                style={{ flex:1, background:T.navyM, border:`1.5px solid ${T.white}12`, borderRadius:10, padding:"12px 16px", color:T.white, fontSize:14, fontFamily:"inherit", outline:"none" }}
                onFocus={e=>e.target.style.borderColor=T.gold} onBlur={e=>e.target.style.borderColor=`${T.white}12`} />
              <Btn onClick={send} style={{ padding:"12px 20px" }}>Send ➤</Btn>
            </div>
          </div>
        ) : (
          <Card style={{ display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:12 }}>
            <div style={{ fontSize:48, opacity:.2 }}>💬</div>
            <div style={{ color:T.gray, fontSize:14 }}>Select a conversation to start messaging</div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// PROFILE PAGE
// ══════════════════════════════════════════════════════════════
function ProfilePage({ user, bookings, setPage, showToast }) {
  const [tab, setTab] = useState("overview");
  if (!user) return null;
  const userBookings = bookings.filter(b=>b.userId===user.id);

  const tabs = [["overview","👤","Overview"],["bookings","🎫","My Bookings"],["settings","⚙️","Settings"]];
  if(user.role==="admin") tabs.push(["admin","🛡️","Admin Panel"]);

  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"32px 24px" }}>
      {/* Profile Header */}
      <Card style={{ marginBottom:24, background:`linear-gradient(135deg,${T.navyM},${T.navyL})` }}>
        <div style={{ display:"flex", gap:24, alignItems:"center" }}>
          <Avatar text={user.avatar} size={72} color={T.gold} />
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <div style={{ fontFamily:"Fraunces, serif", fontSize:22 }}>{user.name}</div>
              {user.verified && <span style={{ fontSize:16 }}>✅</span>}
              <Badge color={user.role==="admin"?T.danger:user.role==="driver"?T.info:T.gold}>{user.role}</Badge>
            </div>
            <div style={{ color:T.gray, fontSize:13, marginBottom:10 }}>{user.email} · {user.phone}</div>
            <div style={{ fontSize:13, color:T.grayL }}>{user.bio}</div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, textAlign:"center" }}>
            {[["⭐",user.rating,"Rating"],["🛣️",user.trips,"Trips"],["📅",user.joined,"Joined"],["📍",user.city,"City"]].map(([icon,val,label])=>(
              <div key={label} style={{ background:`${T.white}06`, borderRadius:8, padding:"8px 12px" }}>
                <div style={{ fontSize:14 }}>{icon}</div>
                <div style={{ fontWeight:700, fontSize:13, color:T.white, margin:"3px 0" }}>{val}</div>
                <div style={{ fontSize:10, color:T.gray }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div style={{ display:"flex", gap:6, marginBottom:20, borderBottom:`1px solid ${T.white}08`, paddingBottom:12 }}>
        {tabs.map(([t,icon,label])=>(
          <button key={t} onClick={()=>{ if(t==="admin") setPage("admin"); else setTab(t); }} style={{ background:tab===t?`${T.gold}18`:"transparent", color:tab===t?T.gold:T.gray, border:`1px solid ${tab===t?T.gold+"44":"transparent"}`, borderRadius:8, padding:"7px 16px", fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
            {icon} {label}
          </button>
        ))}
      </div>

      {tab==="overview" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          <Card>
            <div style={{ fontWeight:700, marginBottom:14, color:T.gold }}>Recent Activity</div>
            {userBookings.slice(0,3).map(b=>{
              const s=DB.schedules.find(s=>s.id===b.scheduleId);
              return (
                <div key={b.id} style={{ display:"flex", gap:12, alignItems:"center", padding:"10px 0", borderBottom:`1px solid ${T.white}06` }}>
                  <div style={{ fontSize:20 }}>🎫</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600 }}>{s?.from} → {s?.to}</div>
                    <div style={{ fontSize:11, color:T.gray }}>{b.ref} · {b.date}</div>
                  </div>
                  <Pill status={b.status} />
                </div>
              );
            })}
            {userBookings.length===0 && <div style={{ color:T.gray, fontSize:13 }}>No bookings yet. <span style={{ color:T.gold, cursor:"pointer" }} onClick={()=>setPage("search")}>Book a trip →</span></div>}
          </Card>
          <Card>
            <div style={{ fontWeight:700, marginBottom:14, color:T.gold }}>Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <Btn full variant="ghost" onClick={()=>setPage("search")}>🔍 Book New Trip</Btn>
              <Btn full variant="ghost" onClick={()=>setPage("tracking")}>📍 Track a Journey</Btn>
              <Btn full variant="ghost" onClick={()=>setPage("messages")}>💬 View Messages</Btn>
              <Btn full variant="ghost" onClick={()=>setPage("agencies")}>🏢 Browse Agencies</Btn>
            </div>
          </Card>
        </div>
      )}

      {tab==="bookings" && (
        <div>
          {userBookings.length===0 && (
            <Card style={{ textAlign:"center", padding:40 }}>
              <div style={{ fontSize:40, marginBottom:12, opacity:.3 }}>🎫</div>
              <div style={{ color:T.gray, marginBottom:16 }}>No bookings yet</div>
              <Btn onClick={()=>setPage("search")}>Book Your First Trip</Btn>
            </Card>
          )}
          {userBookings.map(b=>{
            const s=DB.schedules.find(s=>s.id===b.scheduleId);
            return (
              <Card key={b.id} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", gap:20, alignItems:"center" }}>
                  <div style={{ fontSize:28 }}>🎫</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>{s?.from} → {s?.to}</div>
                    <div style={{ display:"flex", gap:16, fontSize:12, color:T.gray }}>
                      <span>Ref: <b style={{ color:T.gold }}>{b.ref}</b></span>
                      <span>Seat {b.seat}</span>
                      <span>{s?.dep} → {s?.arr}</span>
                      <span>{s?.operator}</span>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontFamily:"Fraunces, serif", fontSize:18, color:T.gold, marginBottom:6 }}>{b.amount?.toLocaleString()} XAF</div>
                    <Pill status={b.status} />
                  </div>
                  <Btn sm onClick={()=>{ setPage("tracking"); }}>Track</Btn>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab==="settings" && (
        <Card>
          <div style={{ fontWeight:700, marginBottom:20, color:T.gold }}>Account Settings</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:0 }}>
            <div><Input label="First Name" value={user.name.split(" ")[0]} onChange={()=>{}} /></div>
            <div style={{ paddingLeft:14 }}><Input label="Last Name" value={user.name.split(" ")[1]||""} onChange={()=>{}} /></div>
          </div>
          <Input label="Email" value={user.email} onChange={()=>{}} type="email" />
          <Input label="Phone" value={user.phone} onChange={()=>{}} />
          <Input label="City" value={user.city} onChange={()=>{}} />
          <Input label="Bio" value={user.bio} onChange={()=>{}} />
          <div style={{ borderTop:`1px solid ${T.white}08`, paddingTop:20, marginTop:8 }}>
            <div style={{ fontWeight:700, marginBottom:14 }}>Change Password</div>
            <Input label="Current Password" value="" onChange={()=>{}} type="password" />
            <Input label="New Password" value="" onChange={()=>{}} type="password" />
          </div>
          <Btn onClick={()=>showToast("Settings Saved","Your profile has been updated.")} style={{ marginTop:8 }}>Save Changes</Btn>
        </Card>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// AUTH PAGE
// ══════════════════════════════════════════════════════════════
function AuthPage({ login, showToast }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("passenger");
  const [phone, setPhone] = useState("");

  const handleLogin = () => {
    const u = DB.users.find(u=>u.email===email);
    if(u && pass.length>=4) { login(u); return; }
    if(email&&pass) { showToast("Invalid credentials","Check your email and password."); return; }
    showToast("Fill in fields","Enter your email and password.");
  };

  const handleRegister = () => {
    if(!name||!email||!pass||!phone){ showToast("Fill all fields","All fields are required."); return; }
    const parts=name.trim().split(" ");
    const newUser={ id:DB.users.length+1, name, email, role, phone, avatar:parts.map(p=>p[0]).join("").slice(0,2).toUpperCase(), rating:5.0, trips:0, joined:new Date().toLocaleDateString("en",{month:"short",year:"numeric"}), city:"Bafoussam", bio:`New ${role} on TransitHub.`, verified:false };
    DB.users.push(newUser);
    login(newUser);
    showToast("Welcome to TransitHub! 🎉","Your account has been created.");
  };

  return (
    <div style={{ minHeight:"90vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 20px", background:`radial-gradient(ellipse 60% 50% at 50% 0%,${T.gold}08,transparent)` }}>
      <div style={{ background:T.navyM, border:`1px solid ${T.gold}25`, borderRadius:20, padding:36, width:"100%", maxWidth:440, boxShadow:"0 40px 100px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily:"Fraunces, serif", fontSize:26, color:T.gold, textAlign:"center", marginBottom:4 }}>TransitHub</div>
        <div style={{ color:T.gray, textAlign:"center", fontSize:13, marginBottom:28 }}>Your smart transport companion</div>

        {/* Tabs */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", background:`${T.white}06`, borderRadius:10, padding:3, marginBottom:28 }}>
          {[["Sign In",true],["Register",false]].map(([label,isL])=>(
            <button key={label} onClick={()=>setIsLogin(isL)} style={{ padding:"8px", borderRadius:8, background:isLogin===isL?T.gold:"transparent", color:isLogin===isL?T.navy:T.gray, border:"none", fontWeight:700, fontSize:13, cursor:"pointer", transition:".2s" }}>{label}</button>
          ))}
        </div>

        {isLogin ? (
          <>
            <Input label="Email" value={email} onChange={setEmail} placeholder="your@email.cm" type="email" />
            <Input label="Password" value={pass} onChange={setPass} placeholder="••••••••" type="password" />
            <Btn full onClick={handleLogin} style={{ marginTop:8 }}>Sign In →</Btn>
            <div style={{ textAlign:"center", color:T.gray, fontSize:12, margin:"16px 0 12px" }}>— or sign in as demo user —</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
              {[["Passenger",DB.users[0]],["Driver",DB.users[1]],["Admin",DB.users[4]]].map(([label,u])=>(
                <button key={label} onClick={()=>login(u)} style={{ background:T.navyL, border:`1px solid ${T.white}12`, borderRadius:8, padding:"8px 4px", color:T.grayL, fontSize:12, fontWeight:600, cursor:"pointer" }}>👤 {label}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            <Input label="Full Name" value={name} onChange={setName} placeholder="John Doe" />
            <Input label="Email" value={email} onChange={setEmail} placeholder="you@example.cm" type="email" />
            <Input label="Phone" value={phone} onChange={setPhone} placeholder="+237 6XX XXX XXX" />
            <Input label="Password" value={pass} onChange={setPass} placeholder="Min 8 characters" type="password" />
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:11, color:T.gray, marginBottom:8, fontWeight:700, letterSpacing:.5, textTransform:"uppercase" }}>I am a</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                {[["👤","passenger","Passenger"],["🚗","driver","Driver"],["🏢","agency","Agency"]].map(([icon,r,label])=>(
                  <button key={r} onClick={()=>setRole(r)} style={{ padding:"10px 6px", borderRadius:8, border:`1.5px solid ${role===r?T.gold:`${T.white}12`}`, background:role===r?`${T.gold}15`:`${T.white}04`, color:role===r?T.gold:T.gray, cursor:"pointer", fontSize:12, fontWeight:600 }}>
                    <div style={{ fontSize:18, marginBottom:4 }}>{icon}</div>{label}
                  </button>
                ))}
              </div>
            </div>
            <Btn full onClick={handleRegister}>Create Account →</Btn>
          </>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// ADMIN PANEL
// ══════════════════════════════════════════════════════════════
function AdminPage({ bookings, schedules, showToast }) {
  const [section, setSection] = useState("dashboard");

  const metrics = [
    { icon:"📋", label:"Total Bookings", value:bookings.length+1282, change:"+12%", up:true },
    { icon:"🚌", label:"Active Vehicles", value:47, change:"+3 new", up:true },
    { icon:"👥", label:"Registered Users", value:3891, change:"+89 today", up:true },
    { icon:"💰", label:"Revenue (XAF)", value:"6.4M", change:"+8% MTD", up:true },
  ];

  const navItems = [["dashboard","📊","Dashboard"],["bookings","📋","Bookings"],["vehicles","🚌","Vehicles"],["routes","🗺️","Routes"],["users","👥","Users"],["reports","📈","Reports"]];

  return (
    <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", minHeight:"calc(100vh - 64px)" }}>
      {/* Sidebar */}
      <div style={{ background:T.navyM, borderRight:`1px solid ${T.white}06`, padding:16, position:"sticky", top:64, height:"calc(100vh - 64px)", overflow:"auto" }}>
        <div style={{ fontSize:11, color:T.gray, fontWeight:700, letterSpacing:.5, textTransform:"uppercase", marginBottom:10, padding:"0 6px" }}>Admin Panel</div>
        {navItems.map(([s,icon,label])=>(
          <div key={s} onClick={()=>setSection(s)} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:8, marginBottom:3, cursor:"pointer", background:section===s?`${T.gold}12`:"transparent", color:section===s?T.gold:T.gray, fontWeight:section===s?700:500, fontSize:14, transition:".15s" }}>
            <span style={{ fontSize:15 }}>{icon}</span>{label}
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding:28, overflow:"auto" }}>
        <div style={{ marginBottom:24 }}>
          <div style={{ fontFamily:"Fraunces, serif", fontSize:24, color:T.white, marginBottom:4 }}>
            {navItems.find(n=>n[0]===section)?.[2]}
          </div>
          <div style={{ color:T.gray, fontSize:13 }}>Welcome, Administrator · {new Date().toLocaleDateString("en",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div>
        </div>

        {section==="dashboard" && (
          <>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
              {metrics.map(m=>(
                <Card key={m.label}>
                  <div style={{ fontSize:13, color:T.gray, marginBottom:6, fontWeight:600 }}>{m.icon} {m.label}</div>
                  <div style={{ fontFamily:"Fraunces, serif", fontSize:28, color:T.white, marginBottom:4 }}>{m.value}</div>
                  <div style={{ fontSize:12, color:m.up?T.success:T.danger }}>{m.up?"↑":"↓"} {m.change}</div>
                </Card>
              ))}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
              <Card>
                <div style={{ fontWeight:700, marginBottom:16, color:T.gold }}>Recent Bookings</div>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr>{["Ref","Passenger","Route","Status"].map(h=><th key={h} style={{ textAlign:"left", fontSize:11, color:T.gray, textTransform:"uppercase", letterSpacing:.5, paddingBottom:8, borderBottom:`1px solid ${T.white}08`, paddingRight:12 }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {[["TH-7842","Mbuwi M.","BFM→DLA","enroute"],["TH-3391","Ngo Marie","DLA→YDE","confirmed"],["TH-7839","Atanga G.","BFM→BAM","pending"],["TH-7838","Fomba E.","DLA→YDE","cancelled"]].map(([ref,p,r,s])=>(
                      <tr key={ref}>
                        {[<span style={{ color:T.gold, fontWeight:700 }}>{ref}</span>,p,r,<Pill status={s}/>].map((v,i)=>(
                          <td key={i} style={{ padding:"8px 12px 8px 0", fontSize:13, borderBottom:`1px solid ${T.white}04`, color:T.white }}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
              <Card>
                <div style={{ fontWeight:700, marginBottom:16, color:T.gold }}>Bookings by Route</div>
                {[["BFM→DLA",85,312],["YDE→DLA",65,238],["DLA→BUE",50,182],["BFM→BAM",40,147],["YDE→BFM",30,109]].map(([r,pct,cnt])=>(
                  <div key={r} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                    <div style={{ width:70, fontSize:12, color:T.gray, textAlign:"right" }}>{r}</div>
                    <div style={{ flex:1, background:`${T.white}06`, borderRadius:100, height:8, overflow:"hidden" }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:`linear-gradient(90deg,${T.gold},${T.goldL})`, borderRadius:100 }} />
                    </div>
                    <div style={{ width:36, fontSize:12, fontWeight:600 }}>{cnt}</div>
                  </div>
                ))}
              </Card>
            </div>
          </>
        )}

        {section==="vehicles" && (
          <Card>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
              <div style={{ fontWeight:700 }}>Vehicle Fleet</div>
              <Btn sm onClick={()=>showToast("Add Vehicle","Vehicle registration form would open here.")}>+ Add Vehicle</Btn>
            </div>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead><tr>{["Plate","Operator","Type","Route","Capacity","Status"].map(h=><th key={h} style={{ textAlign:"left", fontSize:11, color:T.gray, textTransform:"uppercase", letterSpacing:.5, paddingBottom:10, borderBottom:`1px solid ${T.white}08`, paddingRight:16 }}>{h}</th>)}</tr></thead>
              <tbody>
                {schedules.map(s=>(
                  <tr key={s.id}>
                    {[s.plate,s.operator,s.type==="bus"?"🚌 Bus":"🚕 Taxi",`${s.from}→${s.to}`,`${s.seats}`,<Pill status={s.status}/>].map((v,i)=>(
                      <td key={i} style={{ padding:"10px 16px 10px 0", fontSize:13, borderBottom:`1px solid ${T.white}04`, color:T.white }}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {section==="users" && (
          <Card>
            <div style={{ fontWeight:700, marginBottom:16 }}>Registered Users</div>
            {DB.users.map(u=>(
              <div key={u.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 0", borderBottom:`1px solid ${T.white}06` }}>
                <Avatar text={u.avatar} size={36} color={u.role==="admin"?T.danger:u.role==="agency"?T.gold:T.info} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:14 }}>{u.name} {u.verified&&"✅"}</div>
                  <div style={{ fontSize:12, color:T.gray }}>{u.email} · {u.phone}</div>
                </div>
                <Badge color={u.role==="admin"?T.danger:u.role==="agency"?T.gold:T.info}>{u.role}</Badge>
                <Btn sm variant="ghost" onClick={()=>showToast("User Actions","Edit, suspend or verify this user.")}>Manage</Btn>
              </div>
            ))}
          </Card>
        )}

        {["bookings","routes","reports"].includes(section) && (
          <Card style={{ textAlign:"center", padding:60 }}>
            <div style={{ fontSize:40, marginBottom:16, opacity:.3 }}>📊</div>
            <div style={{ color:T.gray, marginBottom:16 }}>Full {section} management panel</div>
            <Btn onClick={()=>showToast("Coming Soon","This section loads from the PHP/MySQL backend.")}>Load from Database</Btn>
          </Card>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// AI CHATBOT
// ══════════════════════════════════════════════════════════════
function ChatBot({ onClose, user, nav }) {
  const [msgs, setMsgs] = useState([
    { from:"bot", text:`Hello${user?` ${user.name.split(" ")[0]}`:""}! 👋 I'm TransitBot, your AI travel assistant. Ask me about routes, booking, tracking, or anything TransitHub! 🚌` }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs, typing]);

  const send = useCallback(async (text) => {
    if (!text.trim()) return;
    const userMsg = { from:"user", text };
    setMsgs(p=>[...p,userMsg]);
    setInput("");
    setTyping(true);

    // Call Anthropic API
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:`You are TransitBot, an AI assistant for TransitHub — a web-based transport booking and tracking system in Cameroon. You help users with:
- Booking buses and taxis between cities (Bafoussam, Douala, Yaoundé, Bamenda, Buea, etc.)
- Tracking booked journeys using reference codes like TH-2026-XXXX
- Finding transport agencies (Touristique Express, General Express, Vatican Express)
- Understanding pricing (Bafoussam→Douala: 5,000–7,000 XAF, Douala→Yaoundé: 4,500–5,500 XAF)
- Cancellation policy (free if 2+ hours before departure)
- Messaging drivers and agencies directly on the platform
Keep replies concise, friendly, and helpful. Use emojis sparingly. If asked to book or track, guide them to the relevant page on TransitHub.`,
          messages:[...msgs, userMsg].filter(m=>m.from).map(m=>({ role: m.from==="user"?"user":"assistant", content: m.text }))
        })
      });
      const data = await response.json();
      const reply = data.content?.[0]?.text || getBotReply(text);
      setTyping(false);
      setMsgs(p=>[...p,{ from:"bot", text:reply }]);
    } catch {
      setTyping(false);
      setMsgs(p=>[...p,{ from:"bot", text:getBotReply(text) }]);
    }
  }, [msgs]);

  const quickReplies = ["How do I book?","Track my trip","Available routes","Cancellation policy","Talk to an agent"];

  return (
    <div style={{ position:"absolute", bottom:70, right:0, width:340, background:T.navyM, border:`1px solid ${T.gold}30`, borderRadius:20, boxShadow:"0 20px 60px rgba(0,0,0,.6)", overflow:"hidden", display:"flex", flexDirection:"column", maxHeight:520, animation:"slideUp .3s ease" }}>
      {/* Header */}
      <div style={{ background:`linear-gradient(135deg,${T.navyL},${T.navy})`, padding:"14px 18px", display:"flex", alignItems:"center", gap:10, borderBottom:`1px solid ${T.gold}20` }}>
        <div style={{ width:36, height:36, borderRadius:"50%", background:`${T.gold}20`, border:`1.5px solid ${T.gold}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🤖</div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700, fontSize:14, color:T.white }}>TransitBot</div>
          <div style={{ fontSize:11, color:T.success, display:"flex", alignItems:"center", gap:4 }}><span style={{ width:6, height:6, background:T.success, borderRadius:"50%", display:"inline-block", animation:"pulse 2s infinite" }} />Online · Powered by Claude AI</div>
        </div>
        <button onClick={onClose} style={{ background:"none", border:"none", color:T.gray, cursor:"pointer", fontSize:16 }}>✕</button>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflow:"auto", padding:"14px 14px 8px", display:"flex", flexDirection:"column", gap:10 }}>
        {msgs.map((m,i)=>(
          <div key={i} style={{ display:"flex", flexDirection:m.from==="user"?"row-reverse":"row", gap:8, alignItems:"flex-end" }}>
            {m.from==="bot" && <div style={{ width:24, height:24, borderRadius:"50%", background:`${T.gold}20`, border:`1px solid ${T.gold}33`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, flexShrink:0 }}>🤖</div>}
            <div style={{ maxWidth:"80%", background:m.from==="user"?T.gold:T.navyL, color:m.from==="user"?T.navy:T.white, padding:"9px 13px", borderRadius:m.from==="user"?"14px 14px 4px 14px":"14px 14px 14px 4px", fontSize:13, lineHeight:1.5, border:m.from==="bot"?`1px solid ${T.white}08`:undefined, whiteSpace:"pre-wrap" }}>
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
            <div style={{ width:24, height:24, borderRadius:"50%", background:`${T.gold}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>🤖</div>
            <div style={{ background:T.navyL, border:`1px solid ${T.white}08`, padding:"9px 14px", borderRadius:"14px 14px 14px 4px", display:"flex", gap:4, alignItems:"center" }}>
              {[0,150,300].map(d=><span key={d} style={{ width:6, height:6, background:T.gray, borderRadius:"50%", display:"inline-block", animation:`blink 1.2s ${d}ms infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Replies */}
      <div style={{ padding:"6px 12px", display:"flex", gap:6, flexWrap:"wrap", borderTop:`1px solid ${T.white}06` }}>
        {quickReplies.map(q=>(
          <button key={q} onClick={()=>{ if(q==="Talk to an agent"){ nav("messages"); onClose(); return; } send(q); }} style={{ background:`${T.gold}10`, border:`1px solid ${T.gold}30`, borderRadius:100, padding:"4px 10px", fontSize:11, color:T.gold, cursor:"pointer", fontWeight:600 }}>{q}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding:"10px 12px", borderTop:`1px solid ${T.white}06`, display:"flex", gap:8 }}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send(input)} placeholder="Ask TransitBot anything..."
          style={{ flex:1, background:`${T.white}06`, border:`1px solid ${T.white}10`, borderRadius:8, padding:"8px 12px", color:T.white, fontSize:13, fontFamily:"inherit", outline:"none" }}
          onFocus={e=>e.target.style.borderColor=T.gold} onBlur={e=>e.target.style.borderColor=`${T.white}10`} />
        <button onClick={()=>send(input)} style={{ background:T.gold, border:"none", borderRadius:8, width:36, height:36, cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", color:T.navy, fontWeight:700 }}>➤</button>
      </div>
    </div>
  );
}

// Placeholder Payments page
function PaymentsPage({ user, showToast }){
  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"32px 24px" }}>
      <div style={{ fontFamily:"Fraunces, serif", fontSize:28, marginBottom:6 }}>💳 Payments</div>
      <p style={{ color:T.gray, marginBottom:20 }}>Manage payment methods and view transaction history. (Placeholder)</p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div style={{ background:T.navyM, border:`1px solid ${T.white}06`, borderRadius:12, padding:18 }}>
          <div style={{ fontWeight:700, marginBottom:8 }}>Add Payment Method</div>
          <div style={{ color:T.gray, marginBottom:12 }}>Support for MTN MoMo and Orange Money coming soon.</div>
          <Btn onClick={()=>showToast("Coming Soon","Digital payments will be available soon.")}>Enable Payments</Btn>
        </div>
        <div style={{ background:T.navyM, border:`1px solid ${T.white}06`, borderRadius:12, padding:18 }}>
          <div style={{ fontWeight:700, marginBottom:8 }}>Transaction History</div>
          <div style={{ color:T.gray }}>No transactions yet.</div>
        </div>
      </div>
    </div>
  );
}

// Placeholder Notifications page
function NotificationsPage({ user, messages }){
  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"32px 24px" }}>
      <div style={{ fontFamily:"Fraunces, serif", fontSize:28, marginBottom:6 }}>🔔 Notifications</div>
      <p style={{ color:T.gray, marginBottom:20 }}>Recent alerts and system messages</p>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {messages.slice().reverse().slice(0,6).map(m=>(
          <div key={m.id} style={{ background:T.navyM, border:`1px solid ${T.white}06`, borderRadius:10, padding:12 }}>
            <div style={{ fontWeight:700 }}>{DB.users.find(u=>u.id===m.from)?.name||"System"}</div>
            <div style={{ color:T.gray, marginTop:6 }}>{m.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
