// Admin panel: one tab per section, add/delete items, pick or upload photos.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useContent } from "../context/ContentContext";
import { saveContent } from "../api";
import { API_BASE } from "../config";
import defaults from "../data/defaults";
import Policies from "./Policies";

const PRESENT = ["hero", "about", "restaurant", "room-1", "room-2", "room-3", ...[1, 2, 3, 4, 5, 6].map((n) => `gallery-${n}`), ...[1, 2, 3, 4, 5, 6, 10].map((n) => `service-${n}`), ...Array.from({ length: 14 }, (_, i) => `menu/${i + 1}`)].map((n) => `/images/${n}.webp`);
const nice = (k) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

function ImageField({ value, onChange, password, say }) {
  const [open, setOpen] = useState(false);
  const upload = async (file) => {
    if (!file) return;
    if (!password) return say("Type the admin password first.");
    const body = new FormData();
    body.append("action", "upload"); body.append("password", password); body.append("photo", file);
    try {
      const r = await fetch(`${API_BASE}/content.php`, { method: "POST", body }).then((x) => x.json());
      if (r.success) { onChange(r.url); say("Photo uploaded. Click Save changes."); } else say(r.message);
    } catch { say("Upload failed. Server not reachable."); }
  };
  return (
    <div className="adm-img">
      {value && <img src={value} alt="" />}
      <button type="button" onClick={() => setOpen(!open)}>{open ? "Close photos" : "Choose photo"}</button>
      <label className="adm-up">Upload new<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files[0])} /></label>
      {open && <div className="adm-pick">{PRESENT.map((p) => <button type="button" key={p} onClick={() => { onChange(p); setOpen(false); }}><img src={p} alt={p} loading="lazy" /></button>)}</div>}
    </div>
  );
}

function Field({ name, value, sample, onChange, ...rest }) {
  if (name === "logo") return <div className="adm-logo"><h3>Logo</h3><ImageField value={value} onChange={onChange} {...rest} /></div>;
  if (name === "image" || name === "logo") return <ImageField value={value} onChange={onChange} {...rest} />;
  if (Array.isArray(value)) return (
    <div className="adm-list">
      <button type="button" className="btn btn-gold" onClick={() => onChange([Object.fromEntries(Object.keys(sample[0]).map((k) => [k, ""])), ...value])}>+ Add new</button>
      <div className="adm-grid">{value.map((v, i) => (
        <div className="adm-card" key={i}>
          <Field value={v} sample={sample[0]} onChange={(n) => onChange(value.map((o, j) => (j === i ? n : o)))} {...rest} />
          <button type="button" className="adm-del" onClick={() => window.confirm("Delete this item?") && onChange(value.filter((_, j) => j !== i))}>Delete</button>
        </div>))}</div>
    </div>);
  if (typeof value === "object") return Object.entries(value).filter(([k]) => k !== "footerCredit").map(([k, v]) => <Field key={k} name={k} value={v} sample={sample?.[k]} onChange={(n) => onChange({ ...value, [k]: n })} {...rest} />);
  const Tag = /text/i.test(name) ? "textarea" : "input";
  return <label>{nice(name)}<Tag value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}

const api = (body) => fetch(`${API_BASE}/content.php`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
const ask = async (body) => { try { return await api(body); } catch { return { success: false, message: "Server not reachable." }; } };
const ICONS = { site: "🏨", links: "🔗", home: "🏠", about: "ℹ️", rooms: "🛏️", menu: "🍽️", gallery: "🖼️", password: "🔒", policies: "📄" };

// Rooms are added and edited in the hotel database. Photos are saved with the website.
const NEW_ROOM = { room_number: "", room_type: "", price_per_night: "", status: "available" };

function RoomCard({ room, password, say, reload, photos, setPhotos }) {
  const [v, setV] = useState(room);
  const off = String(v.status).toLowerCase() === "maintenance";
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const photo = photos.find((p) => String(p.name) === String(room.room_number))?.image || "";
  const others = (name) => photos.filter((p) => String(p.name) !== String(name));
  const save = async () => {
    const r = await ask({ action: "room_save", password, id: room.room_id, number: v.room_number, room_type: v.room_type, price: v.price_per_night, off });
    if (!r.success) return say(r.message || "Room was not saved.");
    // keep the photo with the room if its number changed
    if (photo && String(v.room_number) !== String(room.room_number)) setPhotos([...others(room.room_number), { name: String(v.room_number), image: photo, price: "", text: "" }]);
    say(`Room ${v.room_number} saved.`);
    if (!room.room_id) setV(NEW_ROOM);
    reload();
  };
  return (
    <div className="adm-card">
      <h3>{room.room_id ? `Room ${room.room_number}` : "Add new room"}</h3>
      <label>Room number<input value={v.room_number} onChange={set("room_number")} /></label>
      <label>Room type<input value={v.room_type} onChange={set("room_type")} list="room-types" /></label>
      <label>Price per night<input type="number" min="1" value={v.price_per_night} onChange={set("price_per_night")} /></label>
      {room.room_id && <>
        <label>Show on website<select value={off ? "maintenance" : "available"} onChange={set("status")}><option value="available">Yes</option><option value="maintenance">No (maintenance)</option></select></label>
        <ImageField value={photo} onChange={(image) => setPhotos([...others(room.room_number), { name: String(room.room_number), image, price: "", text: "" }])} password={password} say={say} />
      </>}
      <button type="button" className="btn btn-gold" onClick={save}>{room.room_id ? "Save room" : "Add room"}</button>
    </div>
  );
}

function LiveRooms(props) {
  const [rooms, setRooms] = useState([]);
  const reload = async () => {
    const r = await ask({ action: "room_list", password: props.password });
    if (r.success) setRooms(r.rooms); else props.say(r.message || "Upload the new content.php.");
  };
  useEffect(() => { reload(); }, []);
  return (
    <>
      <datalist id="room-types">{[...new Set(rooms.map((r) => r.room_type))].map((t) => <option key={t} value={t} />)}</datalist>
      <div className="adm-grid">
        <RoomCard room={NEW_ROOM} reload={reload} {...props} />
        {rooms.map((r) => <RoomCard key={r.room_id} room={r} reload={reload} {...props} />)}
      </div>
    </>
  );
}

function LiveMenu({ say }) {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    fetch(`${API_BASE}/menu.php`).then((r) => r.json()).then((d) => setMenu(Array.isArray(d) ? d : [])).catch(() => { setMenu([]); say("Menu could not be loaded."); });
  }, []);
  if (!menu) return <p>Loading menu…</p>;
  return (
    <>
      <p>Change items and prices in the restaurant software. They show here and on the website.</p>
      {menu.map((c) => (
        <details className="ad-box" key={c.category}>
          <summary>{c.category} ({c.items.length})</summary>
          {c.items.map((x, i) => <div className="ad-price" key={i}><span>{x.name}</span><strong>₹{x.price}</strong></div>)}
        </details>))}
    </>
  );
}

function ChangePassword({ setPassword, say }) {
  const [old, setOld] = useState("");
  const [next, setNext] = useState("");
  const change = async () => {
    if (!next) return say("Enter a new password.");
    const r = await ask({ action: "change_password", password: old, new_password: next });
    if (r.success) { setPassword(next); setOld(""); setNext(""); say("Password changed."); } else say(r.message);
  };
  return (
    <div className="ad-box">
      <label>Old password<input type="password" value={old} onChange={(e) => setOld(e.target.value)} /></label>
      <label>New password<input type="text" value={next} onChange={(e) => setNext(e.target.value)} /></label>
      <button type="button" className="btn btn-gold" onClick={change}>Change password</button>
    </div>
  );
}

export default function Admin() {
  const { content, setContent } = useContent();
  const [params, setParams] = useSearchParams();
  const asked = params.get("tab");
  const tab = asked === "password" || defaults[asked] ? asked : "home";
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [msg, setMsg] = useState("");

  const login = async (e) => {
    e.preventDefault();
    const r = await ask({ action: "login", password });
    if (r.success) { setLoggedIn(true); setMsg(""); } else setMsg(r.message || "Please upload the new content.php.");
  };
  const save = async () => {
    try { const r = await saveContent(password, content); setMsg(r.success ? "Saved. Refresh the website to see it." : r.message); }
    catch { setMsg("Server not reachable. Nothing was saved."); }
  };

  if (!loggedIn) return (
    <section className="section page"><form className="ad-login" onSubmit={login}>
      <h1>Admin login</h1>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus /></label>
      <button className="btn btn-gold">Login</button>
      <p role="status">{msg}</p>
    </form></section>
  );

  return (
    <section className="section page"><div className="wrap admin ad">
      <aside className="ad-side">
        {[...Object.keys(defaults), "password"].map((k) => <button type="button" key={k} className={k === tab ? "on" : ""} onClick={() => { setMsg(""); setParams({ tab: k }); }}>{ICONS[k]} {nice(k)}</button>)}
        <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
        <button type="button" onClick={() => { setLoggedIn(false); setPassword(""); }}>Logout</button>
      </aside>
      <div>
        <header className="ad-top">
          <h2>{ICONS[tab]} {nice(tab)}</h2>
          {tab !== "password" && tab !== "menu" && <button type="button" className="btn btn-gold" onClick={save}>Save changes</button>}
        </header>
        <p className="ad-msg" role="status">{msg}</p>
        {tab === "password" ? <ChangePassword setPassword={setPassword} say={setMsg} />
          : tab === "rooms" ? <LiveRooms photos={content.rooms} setPhotos={(rooms) => setContent({ ...content, rooms })} password={password} say={setMsg} />
          : tab === "menu" ? <LiveMenu say={setMsg} />
          : tab === "policies" ? <Policies items={content.policies} onChange={(change) => setContent((c) => ({ ...c, policies: change(c.policies) }))} />
          : <div className="adm-panel"><Field key={tab} name={tab} value={content[tab]} sample={defaults[tab]} onChange={(v) => setContent({ ...content, [tab]: v })} password={password} say={setMsg} /></div>}
      </div>
    </div></section>
  );
}