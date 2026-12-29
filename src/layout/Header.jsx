import { useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { useContent } from "../context/ContentContext";
import { UI } from "../data/oldContent";
import Icon from "../components/Icon";

const LINKS = [["/", "Home", "होम"], ["/about", "About", "हमारे बारे में"], ["/gallery", "Gallery", "गैलरी"], ["/services", "Services", "सेवाएँ"], ["/contact", "Contact", "संपर्क"]];

export default function Header() {
  const { user, logout } = useAuth();
  const { t, theme, setTheme, lang, setLang } = useApp();
  const { site } = useContent().content;
  const [open, setOpen] = useState(false);
  const [choose, setChoose] = useState(false);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const admin = pathname === "/admin";
  const tab = new URLSearchParams(search).get("tab") || "home";
  // In admin, the menu opens the matching editor instead of the website page
  const EDIT = { "/": "home", "/about": "about", "/gallery": "gallery", "/services": "rooms", "/contact": "site" };
  const pick = (to) => { setChoose(false); navigate(to); };
  return (
    <header className="nav solid">
      <div className="wrap nav-in">
        <Link to="/" className="brand">{site.logo && <img className="brand-logo" src={site.logo} alt="" />}{site.name}</Link>
        <nav className={`nav-links ${open ? "open" : ""}`}>
          {LINKS.map(([to, en, hi]) => admin
            ? <Link key={to} to={`/admin?tab=${EDIT[to]}`} className={tab === EDIT[to] ? "active" : ""} onClick={() => setOpen(false)}>{t({ en, hi })}</Link>
            : <NavLink key={to} to={to} onClick={() => setOpen(false)}>{t({ en, hi })}</NavLink>)}
        </nav>
        <div className="nav-tools">
          <button className="tool" onClick={() => setLang(lang === "en" ? "hi" : "en")} aria-label={t(UI.language)}><span className="lang-txt">{lang === "en" ? "हिं" : "EN"}</span></button>
          <button className="tool" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={t(UI.theme)}><Icon name={theme === "dark" ? "sun" : "moon"} size={18} /></button>
          {user ? (
            <details className="account">
              <summary>👤 {user.name}</summary>
              <div>
                <strong>{user.name}</strong>
                <span>{user.mobile}</span>
                <button className="btn btn-gold" onClick={logout}>{t(UI.logout)}</button>
              </div>
            </details>
          ) : null}
          <button className="btn btn-gold nav-book" onClick={() => setChoose(true)}>{t(UI.bookNow)}</button>
          <button className="tool burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t(UI.menu)}><Icon name={open ? "x" : "menu"} size={22} /></button>
        </div>
      </div>
      {choose && (
        <div className="choose" onClick={() => setChoose(false)}>
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>{t({ en: "What would you like?", hi: "आपको क्या चाहिए?" })}</h2>
            <button className="btn btn-gold" onClick={() => pick("/services/hotel")}>{t({ en: "Book a room", hi: "कमरा बुक करें" })}</button>
            <button className="btn btn-gold" onClick={() => pick("/services/restaurant")}>{t({ en: "Order food", hi: "खाना मंगाएँ" })}</button>
            <button className="close" onClick={() => setChoose(false)}>{t({ en: "Close", hi: "बंद करें" })}</button>
          </div>
        </div>
      )}
    </header>
  );
}