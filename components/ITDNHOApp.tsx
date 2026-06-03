// @ts-nocheck
'use client'
/* eslint-disable */
import { useState, useEffect, useRef, useCallback } from 'react';


// ─── DATA ────────────────────────────────────────────────────────────────────

const SEV = {
  1: { label: "Foundational", color: "#2d6a4f", bg: "rgba(45,106,79,0.08)" },
  2: { label: "Notable",      color: "#6b4f1a", bg: "rgba(107,79,26,0.08)" },
  3: { label: "Significant",  color: "#9c5a10", bg: "rgba(156,90,16,0.08)" },
  4: { label: "Severe",       color: "#b03a2e", bg: "rgba(176,58,46,0.08)" },
  5: { label: "Critical",     color: "#7b0d1e", bg: "rgba(123,13,30,0.08)" },
};

const CAT_COLORS = {
  PressFreedom:          "#7b5ea7",
  CivilLiberties:        "#4a7c9e",
  MobViolence:           "#c0392b",
  MinorityPersecution:   "#c0392b",
  WomensRights:          "#8e44ad",
  DigitalRights:         "#1a7a8a",
  ElectoralIntegrity:    "#1a5276",
  Transparency:          "#196f3d",
  Accountability:        "#196f3d",
  ExecutiveOverreach:    "#922b21",
  EmergencyPowers:       "#7d6608",
  Constitutional:        "#2e4057",
  LandmarkJudgment:      "#2e4057",
  FederalStress:         "#5d4037",
  MassProtest:           "#4a235a",
  Surveillance:          "#1a5276",
};



const YEAR_DENSITY = {1947:2,1948:3,1949:1,1950:2,1951:3,1952:1,1953:1,1954:1,1955:1,1956:1,1957:1,1958:1,1959:1,1960:1,1961:1,1962:2,1963:1,1964:1,1965:1,1966:2,1967:1,1968:1,1969:1,1970:1,1971:1,1972:1,1973:1,1974:1,1975:3,1976:3,1977:1,1978:1,1979:1,1980:1,1981:1,1982:1,1983:1,1984:2,1985:2,1986:1,1987:2,1988:1,1989:1,1990:1,1991:1,1992:2,1993:1,1994:1,1995:1,1996:1,1997:1,1998:1,1999:1,2000:2,2001:1,2002:3,2003:1,2004:1,2005:2,2006:1,2007:1,2008:1,2009:1,2010:1,2011:1,2012:2,2013:2,2014:1,2015:2,2016:3,2017:4,2018:2,2019:4,2020:11,2021:9,2022:6,2023:8,2024:8,2025:9,2026:12};

// ─── IMAGE EVIDENCE ──────────────────────────────────────────────────────────
// Wikimedia Commons URLs — all CC licensed or public domain
// Format: { url, caption, credit, type: 'photo'|'document'|'newspaper'|'social' }

const IMAGES = {
  // Partition 1947
  1: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/A_refugee_train%2C_Punjab%2C_1947.jpg/640px-A_refugee_train%2C_Punjab%2C_1947.jpg", caption:"Refugee train, Punjab, 1947", credit:"Wikimedia Commons / Public Domain", type:"photo" },
  ],
  // Gandhi assassination 1948
  123: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mohandas_K._Gandhi%2C_portrait.jpg/440px-Mohandas_K._Gandhi%2C_portrait.jpg", caption:"Mahatma Gandhi, 1931", credit:"Elliott & Fry / Public Domain", type:"photo" },
  ],
  // Constitution 1950
  2: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Constitution_of_India.jpg/440px-Constitution_of_India.jpg", caption:"Original Constitution of India, 1950", credit:"Wikimedia Commons / Public Domain", type:"document" },
  ],
  // Emergency 1975
  4: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Indira_Gandhi_1977.jpg/440px-Indira_Gandhi_1977.jpg", caption:"Prime Minister Indira Gandhi, 1977", credit:"Wikimedia Commons / Public Domain", type:"photo" },
  ],
  // ADM Jabalpur 1976
  6: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Supreme_Court_of_India.jpg/640px-Supreme_Court_of_India.jpg", caption:"Supreme Court of India, New Delhi", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // 1984 anti-Sikh riots
  7: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Indira_Gandhi_official_portrait.jpg/440px-Indira_Gandhi_official_portrait.jpg", caption:"PM Indira Gandhi, assassinated 31 Oct 1984", credit:"Wikimedia Commons / Public Domain", type:"photo" },
  ],
  // Operation Blue Star 1984
  71: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Harmandir_Sahib_illuminated_at_night.jpg/640px-Harmandir_Sahib_illuminated_at_night.jpg", caption:"Harmandir Sahib (Golden Temple), Amritsar", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Babri Masjid 1992
  8: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Babri_Masjid_before_demolition.jpg/640px-Babri_Masjid_before_demolition.jpg", caption:"Babri Masjid before demolition, Ayodhya", credit:"Wikimedia Commons / Public Domain", type:"photo" },
  ],
  // Gujarat 2002
  9: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/NarendraModi-KiranBedi-2009.jpg/440px-NarendraModi-KiranBedi-2009.jpg", caption:"Gujarat Chief Minister Narendra Modi, 2009", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Nirbhaya 2012
  10: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/India_Gate_in_New_Delhi_03-2016.jpg/640px-India_Gate_in_New_Delhi_03-2016.jpg", caption:"India Gate, New Delhi — site of protests after 2012 Delhi rape case", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // AFSPA 1958
  60: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Irom_Chanu_Sharmila.jpg/440px-Irom_Chanu_Sharmila.jpg", caption:"Irom Sharmila, who fasted for 16 years demanding AFSPA repeal", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Irom Sharmila
  101: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Irom_Chanu_Sharmila.jpg/440px-Irom_Chanu_Sharmila.jpg", caption:"Irom Sharmila during her hunger strike", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Demonetisation 2016
  14: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Narendra_Modi_official_portrait.jpg/440px-Narendra_Modi_official_portrait.jpg", caption:"PM Narendra Modi — announced demonetisation on 8 Nov 2016", credit:"Wikimedia Commons / Public Domain", type:"photo" },
  ],
  // CAA protests 2019
  19: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Shaheen_Bagh_protest_%28cropped%29.jpg/640px-Shaheen_Bagh_protest_%28cropped%29.jpg", caption:"Shaheen Bagh sit-in protest against the Citizenship Amendment Act, 2020", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // NDTV Adani takeover
  40: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/NDTV_headquarters.jpg/640px-NDTV_headquarters.jpg", caption:"NDTV headquarters, New Delhi", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Puttaswamy 2017
  16: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Supreme_Court_of_India.jpg/640px-Supreme_Court_of_India.jpg", caption:"Supreme Court of India — delivered Puttaswamy judgment, Aug 2017", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Electoral bonds SC ruling
  29: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Supreme_Court_of_India.jpg/640px-Supreme_Court_of_India.jpg", caption:"Supreme Court struck down electoral bonds scheme, Feb 2024", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Manipur 2023
  28: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Manipur_locator_map.svg/440px-Manipur_locator_map.svg.png", caption:"Manipur state, where ethnic violence began May 2023", credit:"Wikimedia Commons / CC BY-SA", type:"document" },
  ],
  // JNU 2020
  43: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/JNU_main_gate.jpg/640px-JNU_main_gate.jpg", caption:"Jawaharlal Nehru University, New Delhi — site of masked mob attack, Jan 2020", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Farmers protest
  22: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Farmers_protest_India_2020.jpg/640px-Farmers_protest_India_2020.jpg", caption:"Farmers' protest at Delhi border, 2020–2021", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Bhima Koregaon
  17: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Bhima_Koregaon_memorial.jpg/640px-Bhima_Koregaon_memorial.jpg", caption:"Bhima Koregaon victory pillar, Pune district", credit:"Wikimedia Commons / CC BY-SA", type:"photo" },
  ],
  // Pegasus
  25: [
    { url:"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/NSO_Group_logo.svg/440px-NSO_Group_logo.svg.png", caption:"NSO Group — maker of Pegasus spyware used to target Indian journalists and activists", credit:"Wikimedia Commons / Public Domain", type:"document" },
  ],
};


// ─── STYLES ──────────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=IBM+Plex+Mono:wght@300;400;500&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#f2ede4;
  --bg2:#ede7db;
  --bg3:#e5ddd0;
  --ink:#1a1612;
  --ink2:#3d3328;
  --ink3:#6b5f4e;
  --gold:#9a7d3a;
  --gold-dim:rgba(154,125,58,0.18);
  --gold-faint:rgba(154,125,58,0.08);
  --red:#8b2020;
  --red-dim:rgba(139,32,32,0.12);
  --border:rgba(26,22,18,0.1);
  --border2:rgba(26,22,18,0.06);
}
html{scroll-behavior:smooth;}
body{background:var(--bg);color:var(--ink);font-family:'IBM Plex Mono',monospace;min-height:100vh;}
::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-track{background:var(--bg2);} ::-webkit-scrollbar-thumb{background:var(--gold-dim);}

/* GRAIN */
.grain{position:fixed;inset:0;pointer-events:none;z-index:200;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.03'/%3E%3C/svg%3E");
  opacity:.5;}

/* NAV */
nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;background:rgba(242,237,228,0.97);border-bottom:1px solid var(--gold-dim);backdrop-filter:blur(12px);gap:8px;}
.nav-wordmark{display:flex;flex-direction:column;flex-shrink:1;min-width:0;}
.nav-title{font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.nav-tagline{font-size:8px;letter-spacing:.06em;color:var(--ink3);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.nav-links{display:flex;gap:12px;flex-shrink:0;}
.nav-btn{font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);cursor:pointer;background:none;border:none;font-family:inherit;padding:4px 0;transition:color .2s;white-space:nowrap;}
.nav-btn:hover,.nav-btn.active{color:var(--gold);}

/* HERO */
.hero{min-height:100vh;display:flex;flex-direction:column;justify-content:flex-end;padding:80px 24px 48px;position:relative;overflow:hidden;background:var(--bg);}
.hero-bg-year{position:absolute;right:-10px;bottom:-30px;font-family:'Playfair Display',serif;font-size:clamp(100px,28vw,400px);font-weight:900;color:rgba(154,125,58,0.06);line-height:1;pointer-events:none;user-select:none;}
.hero-eyebrow{font-size:9px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);margin-bottom:14px;}
.hero-title{font-family:'Playfair Display',serif;font-size:clamp(42px,11vw,110px);font-weight:900;line-height:.93;letter-spacing:-.02em;color:var(--ink);margin-bottom:8px;}
.hero-title em{font-style:italic;color:var(--gold);}
.hero-subtitle{font-family:'Playfair Display',serif;font-size:clamp(14px,3.5vw,22px);font-weight:400;font-style:italic;color:var(--red);margin-bottom:20px;letter-spacing:.01em;}
.hero-sub{font-family:'Source Serif 4',serif;font-size:clamp(13px,2.5vw,17px);line-height:1.75;color:var(--ink3);max-width:520px;margin-bottom:28px;}
.hero-actions{display:flex;gap:10px;flex-wrap:wrap;}

/* BUTTONS */
.btn-primary{padding:12px 28px;background:var(--ink);color:var(--bg);font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:500;letter-spacing:.15em;text-transform:uppercase;border:none;cursor:pointer;transition:all .2s;}
.btn-primary:hover{background:var(--ink2);}
.btn-ghost{padding:12px 24px;background:transparent;color:var(--ink3);font-family:'IBM Plex Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;border:1px solid var(--border);cursor:pointer;transition:all .2s;}
.btn-ghost:hover{border-color:var(--gold);color:var(--gold);}
.btn-red{padding:12px 28px;background:var(--red);color:var(--bg);font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:500;letter-spacing:.15em;text-transform:uppercase;border:none;cursor:pointer;transition:all .2s;}
.btn-red:hover{background:#a02828;}

/* STATS */
.stats{display:flex;flex-wrap:wrap;border-top:1px solid var(--gold-dim);border-bottom:1px solid var(--gold-dim);background:var(--bg);}
.stat{flex:1;min-width:50%;padding:18px 24px;border-right:1px solid var(--gold-dim);}
.stat:nth-child(2n){border-right:none;}
.stat:nth-child(n+3){border-top:1px solid var(--gold-dim);}
.stat-n{font-family:'Playfair Display',serif;font-size:28px;font-weight:700;color:var(--ink);}
.stat-l{font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3);margin-top:3px;}

/* HEATMAP */
.section-wrap{padding:36px 24px;background:var(--bg);}
.section-label{font-size:8px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);margin-bottom:18px;display:flex;align-items:center;gap:10px;}
.section-label::after{content:'';flex:1;height:1px;background:linear-gradient(to right,var(--gold-dim),transparent);}
.hmap-title{font-family:'Playfair Display',serif;font-size:18px;font-weight:400;color:var(--ink);margin-bottom:4px;}
.hmap-sub{font-size:10px;color:var(--ink3);margin-bottom:20px;line-height:1.5;}
.hmap-bars{display:flex;gap:2px;align-items:flex-end;height:64px;}
.hbar-wrap{display:flex;flex-direction:column;align-items:center;gap:2px;flex:1;cursor:pointer;}
.hbar{width:100%;border-radius:1px;transition:opacity .15s;}
.hbar:hover{opacity:.7;}
.hbar-yr{font-size:5px;color:var(--ink3);writing-mode:vertical-rl;transform:rotate(180deg);}
.hmap-legend{display:flex;gap:10px;margin-top:12px;align-items:center;flex-wrap:wrap;}
.legend-item{display:flex;align-items:center;gap:5px;font-size:8px;letter-spacing:.05em;color:var(--ink3);}
.legend-dot{width:8px;height:8px;flex-shrink:0;}

/* CARDS */
.cards-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1px;background:var(--border);border:1px solid var(--border);}

/* TIMELINE */
.tl-page{padding:52px 0 60px;display:flex;min-height:100vh;background:var(--bg);}
.tl-sidebar{width:156px;flex-shrink:0;padding:18px 0 0 14px;position:sticky;top:46px;align-self:flex-start;max-height:calc(100vh-52px);overflow-y:auto;}
.sidebar-section{margin-bottom:20px;}
.sidebar-label{font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin-bottom:8px;}
.decade-item{padding:4px 0;font-size:10px;letter-spacing:.08em;color:var(--ink3);cursor:pointer;transition:color .15s;display:flex;align-items:center;gap:6px;}
.decade-item::before{content:'';width:10px;height:1px;background:currentColor;opacity:.4;}
.decade-item:hover,.decade-item.active{color:var(--gold);}
.sev-row{display:flex;align-items:center;gap:7px;margin-bottom:6px;cursor:pointer;}
.sev-dot{width:8px;height:8px;border-radius:1px;flex-shrink:0;}
.sev-txt{font-size:9px;letter-spacing:.06em;transition:color .15s;}
.size-row{display:flex;align-items:center;gap:7px;margin-bottom:6px;cursor:pointer;}
.size-txt{font-size:9px;letter-spacing:.06em;transition:color .15s;}

/* main */
.tl-main{flex:1;padding:18px 14px 0;min-width:0;}
.tl-header{margin-bottom:16px;}
.tl-eyebrow{font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3);margin-bottom:3px;}
.tl-htitle{font-family:'Playfair Display',serif;font-size:24px;font-weight:900;color:var(--ink);}
.filters{display:flex;gap:7px;margin-bottom:18px;flex-wrap:wrap;align-items:center;}
.filter-input{background:white;border:1px solid var(--border);color:var(--ink);padding:7px 10px;font-family:'IBM Plex Mono',monospace;font-size:10px;width:100%;max-width:170px;outline:none;transition:border-color .2s;}
.filter-input::placeholder{color:var(--ink3);}
.filter-input:focus{border-color:var(--gold);}
.filter-select{background:white;border:1px solid var(--border);color:var(--ink);padding:7px 10px;font-family:'IBM Plex Mono',monospace;font-size:10px;outline:none;cursor:pointer;appearance:none;max-width:130px;}
.filter-count{font-size:9px;color:var(--ink3);margin-left:auto;white-space:nowrap;}

/* SPINE */
.spine{position:relative;padding-left:22px;}
.spine::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(to bottom,var(--gold),rgba(154,125,58,.04));}
.yr-group{margin-bottom:0;}
.yr-marker{position:relative;display:flex;align-items:center;gap:10px;padding:16px 0 9px;}
.yr-marker::before{content:'';position:absolute;left:-29px;width:9px;height:9px;background:var(--bg);border:2px solid var(--gold);border-radius:50%;}
.yr-label{font-family:'Playfair Display',serif;font-size:16px;font-weight:700;color:var(--gold);}
.yr-count{font-size:8px;letter-spacing:.07em;color:var(--ink3);}

/* ENTRY */
.entry{background:white;border:1px solid var(--border);border-left:3px solid var(--sc,var(--border));margin-bottom:7px;cursor:pointer;transition:all .18s;}
.entry:hover{border-color:rgba(26,22,18,0.16);border-left-color:var(--sc);box-shadow:0 1px 6px rgba(26,22,18,0.05);}
.entry.minor{background:var(--bg);border-style:dashed;}
.entry-inner{padding:12px 13px;}
.entry-top{display:flex;justify-content:space-between;align-items:flex-start;gap:7px;margin-bottom:6px;}
.entry-date{font-size:9px;letter-spacing:.07em;color:var(--ink3);}
.entry-badges{display:flex;gap:4px;align-items:center;flex-wrap:wrap;justify-content:flex-end;}
.badge{font-size:7px;letter-spacing:.09em;text-transform:uppercase;padding:2px 6px;border:1px solid;}
.badge-sev{border-color:var(--sc);color:var(--sc);}
.badge-minor{border-color:var(--ink3);color:var(--ink3);}
.entry-title{font-family:'Playfair Display',serif;font-size:14px;font-weight:700;line-height:1.25;color:var(--ink);margin-bottom:5px;}
.entry.minor .entry-title{font-size:13px;}
.entry-what{font-size:10px;line-height:1.6;color:var(--ink3);margin-bottom:5px;}
.entry-why{font-size:9px;line-height:1.55;color:var(--ink3);font-style:italic;padding-top:6px;border-top:1px solid var(--border2);}
.entry-cats{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px;}
.cat-tag{font-size:7px;letter-spacing:.06em;text-transform:uppercase;padding:2px 6px;border:1px solid transparent;background:var(--bg2);color:var(--ink3);}
.cat-tag.coloured{color:white;}

/* ENTRY IMAGES */
.entry-img-wrap{position:relative;width:80px;height:56px;flex-shrink:0;cursor:pointer;overflow:hidden;border-radius:2px;border:1px solid var(--border);}
.entry-img-wrap img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .2s;}
.entry-img-wrap:hover img{transform:scale(1.05);}
.entry-img-type{position:absolute;bottom:0;left:0;right:0;padding:2px 4px;background:rgba(0,0,0,.55);font-size:7px;letter-spacing:.06em;color:rgba(255,255,255,.8);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.entry-img-count{position:absolute;top:3px;right:3px;background:rgba(0,0,0,.6);color:white;font-size:7px;padding:1px 4px;border-radius:2px;}

/* LIGHTBOX */
.lightbox-overlay{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(6px);}
.lightbox-box{max-width:680px;width:100%;position:relative;}
.lightbox-close-btn{position:absolute;top:-36px;right:0;background:none;border:none;color:rgba(245,240,232,.6);font-size:20px;cursor:pointer;font-family:inherit;transition:color .15s;}
.lightbox-close-btn:hover{color:white;}
.lightbox-img-wrap{width:100%;max-height:70vh;overflow:hidden;background:var(--bg2);}
.lightbox-img-wrap img{width:100%;height:auto;max-height:70vh;object-fit:contain;display:block;}
.lightbox-caption-area{padding:12px 16px;background:rgba(13,13,13,.9);}
.lightbox-caption-title{font-size:13px;color:rgba(245,240,232,.85);margin-bottom:4px;line-height:1.4;}
.lightbox-caption-credit{font-size:10px;color:rgba(245,240,232,.4);letter-spacing:.06em;}
.lightbox-type-badge{font-size:8px;letter-spacing:.12em;text-transform:uppercase;padding:2px 7px;border:1px solid;margin-right:8px;}

/* GALLERY STRIP — record page */
.gallery-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-top:4px;}
.gallery-strip::-webkit-scrollbar{height:2px;}
.gallery-strip::-webkit-scrollbar-thumb{background:var(--gold-dim);}
.gallery-thumb{width:120px;height:80px;flex-shrink:0;cursor:pointer;position:relative;overflow:hidden;border-radius:2px;border:1px solid var(--border);transition:transform .15s;}
.gallery-thumb:hover{transform:scale(1.02);}
.gallery-thumb img{width:100%;height:100%;object-fit:cover;display:block;}
.gallery-thumb-label{position:absolute;bottom:0;left:0;right:0;padding:4px 6px;background:rgba(0,0,0,.6);font-size:8px;color:rgba(255,255,255,.75);line-height:1.3;}

@media(max-width:520px){
  .entry-img-wrap{width:64px;height:44px;}
  .lightbox-overlay{padding:12px;}
}
.load-more-line{text-align:center;font-size:8px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);}

/* RECORD */
.rec-page{padding:64px 20px 48px;max-width:860px;margin:0 auto;background:var(--bg);}
.breadcrumb{font-size:9px;letter-spacing:.07em;text-transform:uppercase;color:var(--ink3);margin-bottom:24px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
.bc-link{cursor:pointer;color:var(--gold);}
.rec-header{border-bottom:2px solid var(--gold-dim);padding-bottom:22px;margin-bottom:26px;}
.rec-meta{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;align-items:center;}
.rec-id{font-size:9px;letter-spacing:.1em;color:var(--ink3);}
.rec-badge{font-size:8px;letter-spacing:.09em;text-transform:uppercase;padding:3px 8px;border:1px solid;}
.rec-title{font-family:'Playfair Display',serif;font-size:clamp(20px,5vw,42px);font-weight:900;line-height:1.1;color:var(--ink);margin-bottom:8px;}
.rec-date{font-size:11px;letter-spacing:.07em;color:var(--gold);}
.rec-body{display:grid;grid-template-columns:1fr;gap:0;}
.rec-sec{margin-bottom:20px;}
.rec-sec-label{font-size:8px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold);margin-bottom:9px;padding-bottom:5px;border-bottom:1px solid var(--gold-dim);}
.rec-sec-text{font-family:'Source Serif 4',serif;font-size:15px;line-height:1.75;color:var(--ink2);}
.rec-sec-text.italic{font-style:italic;color:var(--ink3);}
.rec-sidebar-card{background:var(--bg2);border:1px solid var(--border);padding:14px;margin-bottom:12px;}
.sc-label{font-size:8px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);margin-bottom:9px;}
.sc-row{font-size:10px;line-height:2;color:var(--ink3);}
.sc-val{color:var(--ink);}
.tag-cloud{display:flex;flex-wrap:wrap;gap:4px;}
.tag{font-size:8px;letter-spacing:.06em;padding:3px 7px;border:1px solid var(--border);color:var(--ink3);text-transform:uppercase;}
.tag.inst{border-color:var(--gold-dim);color:var(--gold);}
.tag.preamble{border-color:rgba(139,32,32,0.22);color:var(--red);}

/* SUBMIT */
.submit-page{padding:64px 20px 48px;max-width:640px;margin:0 auto;background:var(--bg);}
.submit-title{font-family:'Playfair Display',serif;font-size:clamp(20px,6vw,40px);font-weight:900;line-height:1.1;color:var(--ink);margin-bottom:10px;}
.submit-sub{font-family:'Source Serif 4',serif;font-size:14px;line-height:1.75;color:var(--ink3);margin-bottom:20px;}
.incident-types{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin-bottom:26px;}
.incident-type{background:white;border:1px solid var(--border);padding:12px;cursor:pointer;transition:all .18s;}
.incident-type:hover,.incident-type.selected{border-color:var(--gold);background:var(--gold-faint);}
.it-icon{font-size:15px;margin-bottom:5px;}
.it-label{font-size:10px;font-weight:500;color:var(--ink);margin-bottom:2px;}
.it-desc{font-size:9px;color:var(--ink3);line-height:1.5;}
.form-group{margin-bottom:15px;}
.form-label{font-size:8px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);margin-bottom:6px;display:block;}
.form-label span{color:var(--red);}
.form-input{width:100%;background:white;border:1px solid var(--border);color:var(--ink);padding:10px 11px;font-family:'Source Serif 4',serif;font-size:14px;outline:none;transition:border-color .2s;resize:none;}
.form-input::placeholder{color:rgba(107,95,78,0.38);}
.form-input:focus{border-color:var(--gold);}
.form-help{font-size:9px;color:var(--ink3);margin-top:4px;line-height:1.5;}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.scale-selector{display:flex;gap:6px;}
.scale-opt{flex:1;padding:9px 6px;border:1px solid var(--border);text-align:center;cursor:pointer;transition:all .18s;background:white;}
.scale-opt:hover,.scale-opt.selected{border-color:var(--sc,var(--gold));background:var(--bg2);}
.scale-opt-label{font-size:8px;letter-spacing:.07em;text-transform:uppercase;color:var(--ink3);}
.scale-opt-dot{width:8px;height:8px;border-radius:1px;margin:4px auto 3px;background:var(--sc,var(--gold-dim));}
.submit-note{background:var(--bg2);border:1px solid var(--border);padding:14px;font-size:10px;color:var(--ink3);line-height:1.65;margin-bottom:20px;}
.submit-note strong{color:var(--ink);}
.submit-success{text-align:center;padding:44px 0;}
.success-icon{font-size:32px;margin-bottom:14px;}
.success-title{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:var(--ink);margin-bottom:8px;}
.success-sub{font-size:12px;color:var(--ink3);line-height:1.65;}

/* FOOTER */
.footer{padding:18px 20px;border-top:1px solid var(--gold-dim);display:flex;justify-content:space-between;align-items:center;background:var(--bg2);flex-wrap:wrap;gap:6px;}
.footer-l{font-size:8px;color:var(--ink3);letter-spacing:.06em;}

/* PAGE ANIM */
.page-wrap{animation:fadeIn .2s ease;}
@keyframes fadeIn{from{opacity:0;transform:translateY(3px);}to{opacity:1;transform:translateY(0);}}

/* MOBILE */
@media(max-width:520px){
  .nav-tagline{display:none;}
  .nav-btn{font-size:8px;letter-spacing:.05em;}
  .nav-links{gap:7px;}
  .hero{padding:64px 14px 32px;}
  .hero-actions{flex-direction:column;}
  .btn-primary,.btn-ghost{width:100%;text-align:center;padding:13px;}
  .tl-page{flex-direction:column;}
  .tl-sidebar{display:none;}
  .tl-main{padding:12px 12px 0;}
  .filters{flex-direction:column;align-items:stretch;}
  .filter-input,.filter-select{max-width:100%;}
  .filter-count{margin-left:0;}
  .incident-types{grid-template-columns:1fr;}
  .form-row{grid-template-columns:1fr;}
  .scale-selector{flex-direction:column;}
  .cards-grid{grid-template-columns:1fr;}
}
`;

// ─── LIGHTBOX ────────────────────────────────────────────────────────────────

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function HBar({ year, count, maxCount, onClick }) {
  const h = Math.max(3, (count / maxCount) * 72);
  const r = count / maxCount;
  const color = r>.8?'#7b0d1e':r>.5?'#b03a2e':r>.25?'#9c5a10':r>.1?'#6b4f1a':'#2d6a4f';
  const show = year%10===0||year===1947||year===2026;
  return (
    <div className="hbar-wrap" title={count>0?`${year}: ${count} event${count!==1?'s':''}`:`${year}`} onClick={()=>count>0&&onClick(year)}>
      <div className="hbar" style={{height:`${h}px`,background:count>0?color:'rgba(26,22,18,0.08)'}}/>
      {show&&<div className="hbar-yr">{year}</div>}
    </div>
  );
}

// Full expanded heatmap modal
function HeatmapModal({ onClose, onYearClick }) {
  useEffect(() => {
    const h = e => { if(e.key==='Escape') onClose(); };
    window.addEventListener('keydown', h);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [onClose]);

  const years = Array.from({length:80},(_,i)=>1947+i);
  const maxCount = Math.max(...years.map(y=>YEAR_DENSITY[y]||0));
  const SEV_COLORS = {
    critical:'#7b0d1e', high:'#b03a2e', elevated:'#9c5a10', low:'#6b4f1a', minimal:'#2d6a4f'
  };
  const getColor = (count) => {
    const r = count / maxCount;
    return r>.8?SEV_COLORS.critical:r>.5?SEV_COLORS.high:r>.25?SEV_COLORS.elevated:r>.1?SEV_COLORS.low:SEV_COLORS.minimal;
  };

  const decades = [
    {label:'1947–1959', years: years.filter(y=>y<=1959)},
    {label:'1960–1969', years: years.filter(y=>y>=1960&&y<=1969)},
    {label:'1970–1979', years: years.filter(y=>y>=1970&&y<=1979)},
    {label:'1980–1989', years: years.filter(y=>y>=1980&&y<=1989)},
    {label:'1990–1999', years: years.filter(y=>y>=1990&&y<=1999)},
    {label:'2000–2009', years: years.filter(y=>y>=2000&&y<=2009)},
    {label:'2010–2019', years: years.filter(y=>y>=2010&&y<=2019)},
    {label:'2020–2026', years: years.filter(y=>y>=2020)},
  ];

  return (
    <div style={{
      position:'fixed',inset:0,z:999,background:'rgba(26,22,18,.92)',
      display:'flex',alignItems:'center',justifyContent:'center',
      padding:16,backdropFilter:'blur(8px)',zIndex:999,
    }} onClick={onClose}>
      <div style={{
        background:'var(--bg)',maxWidth:900,width:'100%',maxHeight:'90vh',
        overflowY:'auto',padding:'28px 24px 24px',position:'relative',
        border:'1px solid var(--gold-dim)',
      }} onClick={e=>e.stopPropagation()}>

        {/* Header */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24}}>
          <div>
            <div style={{fontSize:8,letterSpacing:'.22em',textTransform:'uppercase',color:'var(--gold)',marginBottom:6}}>Democratic Pressure Index</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:'var(--ink)'}}>Institutional Stress by Year · 1947–2026</div>
            <div style={{fontSize:10,color:'var(--ink3)',marginTop:4}}>Each bar = archived events. Click any year to jump to it in the timeline.</div>
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',fontSize:18,color:'var(--ink3)',cursor:'pointer',padding:'4px 8px',flexShrink:0}}>✕</button>
        </div>

        {/* Decade rows */}
        {decades.map(dec => (
          <div key={dec.label} style={{marginBottom:24}}>
            <div style={{fontSize:8,letterSpacing:'.18em',textTransform:'uppercase',color:'var(--ink3)',marginBottom:10,paddingBottom:6,borderBottom:'1px solid var(--border2)'}}>{dec.label}</div>
            <div style={{display:'flex',gap:3,alignItems:'flex-end',height:80}}>
              {dec.years.map(year => {
                const count = YEAR_DENSITY[year]||0;
                const h = count>0 ? Math.max(6,(count/maxCount)*76) : 4;
                const color = count>0 ? getColor(count) : 'rgba(26,22,18,0.07)';
                return (
                  <div
                    key={year}
                    style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3,cursor:count>0?'pointer':'default'}}
                    onClick={()=>count>0&&(onYearClick(year),onClose())}
                    title={count>0?`${year}: ${count} record${count!==1?'s':''}`:year}
                  >
                    <div style={{
                      width:'100%',borderRadius:1,
                      height:h,background:color,
                      transition:'opacity .15s',
                      opacity:1,
                    }}
                    onMouseEnter={e=>e.target.style.opacity='.7'}
                    onMouseLeave={e=>e.target.style.opacity='1'}
                    />
                    <div style={{fontSize:7,color:'var(--ink3)',writingMode:'vertical-rl',transform:'rotate(180deg)',letterSpacing:'.03em'}}>{year}</div>
                    {count>0&&<div style={{fontSize:7,color:color,fontWeight:600,marginTop:-2}}>{count}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Legend */}
        <div style={{display:'flex',gap:12,flexWrap:'wrap',paddingTop:16,borderTop:'1px solid var(--border2)'}}>
          {Object.entries(SEV_COLORS).map(([label,color])=>(
            <div key={label} style={{display:'flex',alignItems:'center',gap:5,fontSize:8,letterSpacing:'.06em',color:'var(--ink3)'}}>
              <div style={{width:10,height:10,background:color,borderRadius:1,flexShrink:0}}/>
              {label.charAt(0).toUpperCase()+label.slice(1)}
            </div>
          ))}
          <div style={{marginLeft:'auto',fontSize:8,color:'var(--ink3)'}}>Click any bar to open that year in the timeline</div>
        </div>
      </div>
    </div>
  );
}

function Lightbox({ img, onClose }) {
  useEffect(() => {
    const h = e => { if(e.key==='Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const typeColor = { photo:'#5a7a9e', document:'#4a7c59', newspaper:'#8b6914', social:'#1a1a2e' };
  const typeIcon  = { photo:'◉', document:'⊞', newspaper:'◈', social:'𝕏' };
  const color = typeColor[img.type] || '#6b5f4e';
  const icon  = typeIcon[img.type]  || '◈';

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <div className="lightbox-box" onClick={e=>e.stopPropagation()}>
        <button className="lightbox-close-btn" onClick={onClose}>✕</button>

        {/* Placeholder visual — real img loads on production */}
        <div className="lightbox-img-wrap" style={{
          background:`linear-gradient(135deg, ${color}18 0%, ${color}30 100%)`,
          minHeight:220, display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center', gap:12,
        }}>
          <span style={{fontSize:52,opacity:.5,color}}>{icon}</span>
          <span style={{
            fontSize:10,letterSpacing:'.12em',textTransform:'uppercase',
            color, opacity:.7, textAlign:'center', padding:'0 20px',
          }}>{img.type}</span>
          <span style={{
            fontSize:11,color:'rgba(26,22,18,.5)',
            textAlign:'center',padding:'0 24px',lineHeight:1.5,
            fontFamily:"'Source Serif 4', serif", fontStyle:'italic',
          }}>{img.caption}</span>
          <a
            href={img.url}
            target="_blank"
            rel="noreferrer"
            onClick={e=>e.stopPropagation()}
            style={{
              fontSize:9,letterSpacing:'.1em',textTransform:'uppercase',
              color, border:`1px solid ${color}55`, padding:'5px 12px',
              textDecoration:'none', marginTop:4,
            }}
          >
            View on Wikimedia ↗
          </a>
        </div>

        <div className="lightbox-caption-area">
          <div style={{marginBottom:6}}>
            <span className="lightbox-type-badge" style={{borderColor:color,color}}>{img.type}</span>
          </div>
          <div className="lightbox-caption-title">{img.caption}</div>
          <div className="lightbox-caption-credit">{img.credit}</div>
        </div>
      </div>
    </div>
  );
}

// ─── ENTRY ────────────────────────────────────────────────────────────────────

function Entry({ r, onOpen }) {
  const s = SEV[r.severity];
  const isMinor = r.size === 'minor';
  const imgs = IMAGES[r.id] || [];
  const [lightboxImg, setLightboxImg] = useState(null);

  const TYPE_COLOR = { photo:'#5a7a9e', document:'#4a7c59', newspaper:'#8b6914', social:'#1a1a2e' };
  const TYPE_ICON  = { photo:'◉', document:'⊞', newspaper:'◈', social:'𝕏' };

  return (
    <>
      {lightboxImg && <Lightbox img={lightboxImg} onClose={()=>setLightboxImg(null)}/>}
      <div className={`entry${isMinor?' minor':''}`} style={{'--sc':s.color}}>
        <div className="entry-inner">
          <div className="entry-top">
            <div style={{flex:1,minWidth:0}}>
              <div className="entry-date">{r.date}</div>
            </div>
            <div className="entry-badges">
              {isMinor && <span className="badge badge-minor">Minor</span>}
              <span className="badge badge-sev">{s.label}</span>
            </div>
          </div>

          {/* Title */}
          <div style={{marginBottom:6}}>
            <div className="entry-title" onClick={()=>onOpen(r)} style={{cursor:'pointer'}}>{r.title}</div>
          </div>

          <div className="entry-what">{r.what}</div>
          {!isMinor && <div className="entry-why">"{r.why}"</div>}
          <div className="entry-cats">
            {r.category.slice(0,4).map(c=>{
              const col = CAT_COLORS[c];
              return <span key={c} className={`cat-tag${col?' coloured':''}`} style={col?{background:col,borderColor:col}:{}}>{c}</span>;
            })}
            {imgs.length > 0 && (
              <span className="cat-tag" style={{borderColor:'var(--gold)',color:'var(--gold)',marginLeft:'auto'}} onClick={()=>onOpen(r)}>
                ◉ {imgs.length} image{imgs.length>1?'s':''}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

const ITEMS_PER_PAGE = 8;

function TimelinePage({ records, onOpen, initialYear, onClearYear }) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterSev, setFilterSev] = useState('');
  const [filterSize, setFilterSize] = useState('');
  const [yearFilter, setYearFilter] = useState(initialYear || null);
  const [visible, setVisible] = useState(ITEMS_PER_PAGE);
  const loaderRef = useRef(null);

  const categories = [...new Set(records.flatMap(r=>r.category))].sort();

  const filtered = records.filter(r=>{
    const q = search.toLowerCase();
    if(q && !r.title.toLowerCase().includes(q) && !r.what.toLowerCase().includes(q)) return false;
    if(filterCat && !r.category.includes(filterCat)) return false;
    if(filterSev && r.severity!==parseInt(filterSev)) return false;
    if(filterSize && r.size!==filterSize) return false;
    if(yearFilter && r.year!==yearFilter) return false;
    return true;
  });

  const sorted = [...filtered].sort((a,b)=>b.year-a.year||b.date.localeCompare(a.date));
  const shown = sorted.slice(0, visible);

  // infinite scroll
  useEffect(()=>{
    const obs = new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting && visible < sorted.length) {
        setVisible(v => v + ITEMS_PER_PAGE);
      }
    },{threshold:0.1});
    if(loaderRef.current) obs.observe(loaderRef.current);
    return ()=>obs.disconnect();
  },[visible, sorted.length]);

  useEffect(()=>{ setVisible(ITEMS_PER_PAGE); },[search,filterCat,filterSev,filterSize]);

  const byYear = shown.reduce((acc,r)=>{
    if(!acc[r.year]) acc[r.year]=[];
    acc[r.year].push(r);
    return acc;
  },{});
  const years = Object.keys(byYear).sort((a,b)=>b-a);
  const decades = [...new Set(sorted.map(r=>Math.floor(r.year/10)*10))].sort((a,b)=>b-a);

  const clear = ()=>{ setSearch(''); setFilterCat(''); setFilterSev(''); setFilterSize(''); };

  return (
    <div className="tl-page page-wrap">
      <div className="tl-sidebar">
        <div className="sidebar-section">
          <div className="sidebar-label">Decades</div>
          {decades.map(d=>(
            <div key={d} className="decade-item" onClick={()=>{ setSearch(''); setFilterCat(''); setFilterSev(''); setFilterSize(''); }}>
              {d}s
            </div>
          ))}
        </div>
        <div className="sidebar-section">
          <div className="sidebar-label">Severity</div>
          {[5,4,3,2,1].map(s=>(
            <div key={s} className="sev-row" onClick={()=>setFilterSev(filterSev===String(s)?'':String(s))}>
              <div className="sev-dot" style={{background:SEV[s].color}}/>
              <span className="sev-txt" style={{color:filterSev===String(s)?SEV[s].color:'var(--ink3)'}}>{SEV[s].label}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-section">
          <div className="sidebar-label">Scale</div>
          {[['','All events'],['major','Major'],['minor','Minor / Micro']].map(([v,l])=>(
            <div key={v} className="size-row" onClick={()=>setFilterSize(v)}>
              <span className="size-txt" style={{color:filterSize===v?'var(--gold)':'var(--ink3)'}}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="tl-main">
        <div className="tl-header">
          <div className="tl-eyebrow">Archive · {filtered.length} records</div>
          <div className="tl-htitle">Timeline of Erosion</div>
        </div>
        {yearFilter && (
          <div style={{
            display:'flex',alignItems:'center',justifyContent:'space-between',
            background:'var(--gold-faint)',border:'1px solid var(--gold-dim)',
            padding:'8px 14px',marginBottom:14,
          }}>
            <span style={{fontSize:10,letterSpacing:'.1em',color:'var(--gold)'}}>
              ◈ Showing {YEAR_DENSITY[yearFilter]||0} records from <strong>{yearFilter}</strong>
            </span>
            <button onClick={()=>{setYearFilter(null);if(onClearYear)onClearYear();}} style={{
              background:'none',border:'none',color:'var(--gold)',fontSize:11,cursor:'pointer',fontFamily:'inherit',
            }}>Clear ✕</button>
          </div>
        )}
        <div className="filters">
          <input className="filter-input" placeholder="Search events…" value={search} onChange={e=>setSearch(e.target.value)}/>
          <select className="filter-select" value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
            <option value="">All categories</option>
            {categories.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
          {(search||filterCat||filterSev||filterSize) && (
            <button className="btn-ghost" style={{padding:'9px 16px',fontSize:9}} onClick={clear}>Clear</button>
          )}
          <span className="filter-count">{visible < sorted.length ? `${visible} of ${filtered.length}` : `${filtered.length}`} records</span>
        </div>

        <div className="spine">
          {years.length===0 && (
            <div style={{padding:'60px 0',color:'var(--ink3)',fontStyle:'italic',fontSize:13}}>No records match.</div>
          )}
          {years.map(y=>(
            <div key={y} className="yr-group">
              <div className="yr-marker">
                <span className="yr-label">{y}</span>
                <span className="yr-count">{byYear[y].length} event{byYear[y].length!==1?'s':''}</span>
              </div>
              {byYear[y].map(r=><Entry key={r.id} r={r} onOpen={onOpen}/>)}
            </div>
          ))}
          {/* Infinite scroll sentinel */}
          {visible < sorted.length && (
            <div ref={loaderRef} className="load-more-wrap">
              <div className="load-more-line">Loading more records…</div>
            </div>
          )}
          {visible >= sorted.length && sorted.length > 0 && (
            <div className="load-more-wrap">
              <div className="load-more-line">— End of archive · {sorted.length} records displayed —</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SubmitPage() {
  const [type, setType] = useState('');
  const [scale, setScale] = useState('');
  const [form, setForm] = useState({ title:'', date:'', what:'', why:'', sources:'', email:'' });
  const [submitted, setSubmitted] = useState(false);

  const types = [
    { id:'incident',  icon:'⚡', label:'Incident / Event',      desc:'A specific event — arrest, demolition, riot, legislation, verdict' },
    { id:'pattern',   icon:'📈', label:'Pattern / Trend',        desc:'A recurring behaviour — online harassment, regulatory targeting' },
    { id:'statement', icon:'💬', label:'Statement / Speech',     desc:'A remark by a public official, leader or institution' },
    { id:'social',    icon:'📱', label:'Online / Social Media',  desc:'A viral post, coordinated harassment campaign, platform censorship' },
  ];

  const scales = [
    { id:'micro', label:'Micro', desc:'Local / individual', color:'#2d6a4f' },
    { id:'minor', label:'Minor', desc:'State-level / notable', color:'#6b4f1a' },
    { id:'major', label:'Major', desc:'National / constitutional', color:'#8b2020' },
  ];

  const update = k => e => setForm(f=>({...f,[k]:e.target.value}));

  const submit = () => {
    if(!form.title||!form.date||!form.what) return;
    setSubmitted(true);
  };

  if(submitted) return (
    <div className="submit-page page-wrap">
      <div className="submit-success">
        <div className="success-icon">◎</div>
        <div className="success-title">Submission received</div>
        <div className="success-sub">
          Thank you. Every record matters — small and large.<br/>
          Your submission enters the moderation queue and will be reviewed<br/>
          before publication. We may reach out if additional sources are needed.
        </div>
        <div style={{marginTop:32}}>
          <button className="btn-ghost" onClick={()=>setSubmitted(false)}>Submit another</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="submit-page page-wrap">
      <div className="submit-hero">
        <div style={{fontSize:9,letterSpacing:'.25em',textTransform:'uppercase',color:'var(--gold)',marginBottom:16}}>Public Submission</div>
        <div className="submit-title">Document what you witnessed</div>
        <div className="submit-sub">
          This archive is built from evidence. Whether you witnessed a bulldozer demolition in your neighbourhood, a journalist being harassed online, a hate speech statement at a rally, or a government decision that went unreported — it belongs here.
          <br/><br/>
          <strong style={{color:'var(--ink)'}}>Small incidents matter.</strong> Democratic erosion is not only about Emergency proclamations. It is the accumulation of ten thousand smaller moments.
        </div>

        <div style={{fontFamily:"'IBM Plex Mono'",fontSize:9,letterSpacing:'.2em',textTransform:'uppercase',color:'var(--ink3)',marginBottom:12}}>What are you documenting?</div>
        <div className="incident-types">
          {types.map(t=>(
            <div key={t.id} className={`incident-type${type===t.id?' selected':''}`} onClick={()=>setType(t.id)}>
              <div className="it-icon">{t.icon}</div>
              <div className="it-label">{t.label}</div>
              <div className="it-desc">{t.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="submit-note">
        <strong>Moderation policy:</strong> All submissions are reviewed before publication. We require at least one verifiable source. Anonymous submissions are accepted. Your email is optional and used only for follow-up if needed.
      </div>

      <div className="form-group">
        <label className="form-label">Title / headline <span>*</span></label>
        <input className="form-input" placeholder="What happened, in one sentence" value={form.title} onChange={update('title')}/>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Date <span>*</span></label>
          <input className="form-input" type="date" value={form.date} onChange={update('date')}/>
        </div>
        <div className="form-group">
          <label className="form-label">Location</label>
          <input className="form-input" placeholder="State / city / online" value={form.location} onChange={update('location')}/>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">What happened <span>*</span></label>
        <textarea className="form-input" rows={5} placeholder="Describe the event factually. Who, what, where. No commentary needed — just the facts as you know them." value={form.what} onChange={update('what')}/>
      </div>

      <div className="form-group">
        <label className="form-label">Why it matters</label>
        <textarea className="form-input" rows={3} placeholder="What democratic norm, right or institution does this touch? Why should it be archived?" value={form.why} onChange={update('why')}/>
      </div>

      <div className="form-group">
        <label className="form-label">Sources <span>*</span></label>
        <textarea className="form-input" rows={3} placeholder="URLs, article titles, FIR numbers, video links, court documents, social media posts (screenshots preferred). One per line." value={form.sources} onChange={update('sources')}/>
        <div className="form-help">At least one verifiable source required. Screenshots of social posts are accepted — please describe what they show.</div>
      </div>

      <div className="form-group">
        <label className="form-label">Scale of incident</label>
        <div className="scale-selector">
          {scales.map(s=>(
            <div key={s.id} className={`scale-opt${scale===s.id?' selected':''}`} style={{'--sc':s.color}} onClick={()=>setScale(s.id)}>
              <div className="scale-opt-dot" style={{background:scale===s.id?s.color:'var(--border)'}}/>
              <div className="scale-opt-label">{s.label}</div>
              <div style={{fontSize:8,color:'var(--ink3)',marginTop:2}}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Your email (optional)</label>
        <input className="form-input" type="email" placeholder="For follow-up only. Not published." value={form.email} onChange={update('email')}/>
      </div>

      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <button className="btn-red" onClick={submit} disabled={!form.title||!form.date||!form.what}>
          Submit for moderation →
        </button>
        <span style={{fontSize:10,color:'var(--ink3)'}}>Reviewed before publication</span>
      </div>
    </div>
  );
}

// ─── RECORD GALLERY ──────────────────────────────────────────────────────────

function RecordGallery({ imgs }) {
  const [lightboxImg, setLightboxImg] = useState(null);
  const TYPE_COLOR = { photo:'#5a7a9e', document:'#4a7c59', newspaper:'#8b6914', social:'#1a1a2e' };
  const TYPE_ICON  = { photo:'◉', document:'⊞', newspaper:'◈', social:'𝕏' };

  return (
    <>
      {lightboxImg && <Lightbox img={lightboxImg} onClose={()=>setLightboxImg(null)}/>}
      <div className="gallery-strip">
        {imgs.map((img, i) => {
          const color = TYPE_COLOR[img.type] || '#6b5f4e';
          const icon  = TYPE_ICON[img.type]  || '◈';
          return (
            <div key={i} className="gallery-thumb" onClick={()=>setLightboxImg(img)}>
              {/* Placeholder — real image loads on production */}
              <div style={{
                width:'100%',height:'100%',
                background:`linear-gradient(135deg,${color}20,${color}40)`,
                display:'flex',flexDirection:'column',
                alignItems:'center',justifyContent:'center',gap:4,
              }}>
                <span style={{fontSize:22,opacity:.6,color}}>{icon}</span>
                <span style={{fontSize:7,letterSpacing:'.08em',textTransform:'uppercase',color,opacity:.8}}>
                  {img.type}
                </span>
              </div>
              <div className="gallery-thumb-label">{img.caption}</div>
            </div>
          );
        })}
      </div>
      <div style={{fontSize:9,color:'var(--ink3)',marginTop:6,letterSpacing:'.04em'}}>
        Images from Wikimedia Commons (CC / Public Domain). Click to view caption and link to source. Real images load on the deployed site.
      </div>
    </>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function ITDNHOApp({ initialRecords }: { initialRecords: any[] }) {
  const [page, setPage] = useState('home');
  const [selected, setSelected] = useState(null);
  const [heatmapOpen, setHeatmapOpen] = useState(false);
  const [filterYear, setFilterYear] = useState(null);

  const allYears = [];
  for(let y=1947;y<=2026;y++) allYears.push(y);
  const maxCount = Math.max(...Object.values(YEAR_DENSITY));

  function nav(p){ setPage(p); setSelected(null); window.scrollTo(0,0); }
  function openRecord(r){ setSelected(r); setPage('record'); window.scrollTo(0,0); }
  const recent = [...initialRecords].sort((a,b)=>b.year-a.year).slice(0,6);

  return (
    <>
      <style>{CSS}</style>
      <div className="grain"/>
      {heatmapOpen && (
        <HeatmapModal
          onClose={()=>setHeatmapOpen(false)}
          onYearClick={(year)=>{ setFilterYear(year); nav('timeline'); }}
        />
      )}

      <nav>
        <div className="nav-wordmark">
          <div className="nav-title">It Did Not Happen Overnight</div>
          <div className="nav-tagline">Erosion of Indian Democracy · 1947–2026</div>
        </div>
        <div className="nav-links">
          {[['home','Archive'],['timeline','Timeline'],['submit','Submit'],['methodology','Methodology']].map(([p,l])=>(
            <button key={p} className={`nav-btn${page===p?' active':''}`} onClick={()=>nav(p)}>{l}</button>
          ))}
        </div>
      </nav>

      {/* ── HOME ── */}
      {page==='home' && (
        <div className="page-wrap">
          <div className="hero">
            <div className="hero-bg-year">2026</div>
            <div className="hero-top">
              <div className="hero-eyebrow">Public Archive · India · 1947–2026</div>
            </div>
            <h1 className="hero-title">It Did Not<br/><em>Happen</em><br/>Overnight</h1>
            <div className="hero-subtitle">Erosion of Indian Democracy</div>
            <p className="hero-sub">
              A citation-first public archive of institutional stress, democratic pressure points, rights violations, and constitutional-governance events in India. Every record is source-backed. Nothing is published without moderation.
            </p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={()=>nav('timeline')}>Enter the Timeline →</button>
              <button className="btn-ghost" onClick={()=>nav('submit')}>Submit an Incident</button>
              <button className="btn-ghost" onClick={()=>nav('methodology')}>Methodology</button>
            </div>
          </div>

          <div className="stats">
            {[
              [initialRecords.length,'Archived Records'],
              ['79','Years Documented'],
              ['5','Live Feeds'],
              ['Daily','Ingestion Cycle'],
            ].map(([n,l])=>(
              <div key={l} className="stat">
                <div className="stat-n">{n}</div>
                <div className="stat-l">{l}</div>
              </div>
            ))}
          </div>

          <div className="section-wrap">
            <div className="section-label">Democratic Pressure Index</div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4}}>
              <div className="hmap-title">Institutional stress by year, 1947–2026</div>
              <button
                onClick={()=>setHeatmapOpen(true)}
                style={{
                  background:'none',border:'1px solid var(--gold-dim)',
                  color:'var(--gold)',fontFamily:'inherit',fontSize:8,
                  letterSpacing:'.12em',textTransform:'uppercase',
                  padding:'4px 10px',cursor:'pointer',flexShrink:0,
                  transition:'all .15s',
                }}
                onMouseEnter={e=>{e.target.style.background='var(--gold-faint)';}}
                onMouseLeave={e=>{e.target.style.background='none';}}
              >
                Expand ↗
              </button>
            </div>
            <div className="hmap-sub">Each bar = archived events. Colour intensity reflects density. Click any bar or Expand to explore by year.</div>
            <div className="hmap-bars">
              {allYears.map(y=>(
                <HBar key={y} year={y} count={YEAR_DENSITY[y]||0} maxCount={maxCount} onClick={()=>{ setFilterYear(y); nav('timeline'); }}/>
              ))}
            </div>
            <div className="hmap-legend">
              {[['#2d6a4f','Minimal'],['#6b4f1a','Low'],['#9c5a10','Elevated'],['#b03a2e','High'],['#7b0d1e','Critical']].map(([c,l])=>(
                <div key={l} className="legend-item"><div className="legend-dot" style={{background:c}}/>{l}</div>
              ))}
            </div>
          </div>

          <div className="section-wrap" style={{paddingTop:0}}>
            <div className="section-label">Recent Records</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'1px',background:'var(--border)',border:'1px solid var(--border)'}}>
              {recent.map(r=>{
                const s = SEV[r.severity];
                return (
                  <div key={r.id} style={{background:'white',padding:24,cursor:'pointer',position:'relative',overflow:'hidden',transition:'background .2s'}}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--bg)'}
                    onMouseLeave={e=>e.currentTarget.style.background='white'}
                    onClick={()=>openRecord(r)}>
                    <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:s.color}}/>
                    <div style={{fontSize:9,letterSpacing:'.12em',color:'var(--ink3)',marginBottom:8}}>{r.date}</div>
                    <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,lineHeight:1.3,color:'var(--ink)',marginBottom:8}}>{r.title}</div>
                    <div style={{fontSize:11,lineHeight:1.6,color:'var(--ink3)'}}>{r.what.slice(0,120)}…</div>
                    <div style={{marginTop:12,display:'flex',gap:5,flexWrap:'wrap'}}>
                      <span style={{fontSize:8,padding:'2px 8px',border:`1px solid ${s.color}`,color:s.color,letterSpacing:'.1em',textTransform:'uppercase'}}>{s.label}</span>
                      {r.size==='minor'&&<span style={{fontSize:8,padding:'2px 8px',border:'1px solid var(--border)',color:'var(--ink3)',letterSpacing:'.1em',textTransform:'uppercase'}}>Minor</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{background:'var(--bg2)',padding:'32px 48px',borderTop:'1px solid var(--gold-dim)',textAlign:'center'}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontStyle:'italic',color:'var(--ink3)',marginBottom:8}}>
              "Eternal vigilance is the price of liberty."
            </div>
            <div style={{fontSize:9,letterSpacing:'.2em',color:'var(--ink3)'}}>ITDNHO · A neutral public record · Updated daily</div>
          </div>

          <div className="footer">
            <div className="footer-l">It Did Not Happen Overnight · Erosion of Indian Democracy</div>
            <div className="footer-l">RSS + X monitoring · Moderated before publication</div>
          </div>
        </div>
      )}

      {/* ── TIMELINE ── */}
      {page==='timeline' && (
        <TimelinePage records={initialRecords} onOpen={openRecord} initialYear={filterYear} onClearYear={()=>setFilterYear(null)}/>
      )}

      {/* ── RECORD ── */}
      {page==='record' && selected && (()=>{
        const r = selected;
        const s = SEV[r.severity];
        return (
          <div className="rec-page page-wrap">
            <div className="breadcrumb">
              <span className="bc-link" onClick={()=>nav('home')}>Archive</span>
              <span>·</span>
              <span className="bc-link" onClick={()=>nav('timeline')}>Timeline</span>
              <span>·</span>
              <span>REC–{String(r.id).padStart(4,'0')}</span>
            </div>
            <div className="rec-header">
              <div className="rec-meta">
                <span className="rec-id">REC–{String(r.id).padStart(4,'0')}</span>
                <span className="rec-badge" style={{borderColor:s.color,color:s.color}}>{s.label}</span>
                <span className="rec-badge" style={{borderColor:'var(--gold)',color:'var(--gold)'}}>{r.confidence} Confidence</span>
                {r.size==='minor'&&<span className="rec-badge" style={{borderColor:'var(--ink3)',color:'var(--ink3)'}}>Minor event</span>}
              </div>
              <h1 className="rec-title">{r.title}</h1>
              <div className="rec-date">{r.date}</div>
            </div>
            <div className="rec-body">
              <div>
                <div className="rec-sec">
                  <div className="rec-sec-label">What happened</div>
                  <p className="rec-sec-text">{r.what}</p>
                </div>
                <div className="rec-sec">
                  <div className="rec-sec-label">Why it matters</div>
                  <p className="rec-sec-text italic">{r.why}</p>
                </div>
                {/* Evidence gallery — only shown if images exist */}
                {(IMAGES[r.id]||[]).length > 0 && (
                  <div className="rec-sec">
                    <div className="rec-sec-label">Evidence & Documentation</div>
                    <RecordGallery imgs={IMAGES[r.id]}/>
                  </div>
                )}
                <div className="rec-sec">
                  <div className="rec-sec-label">Institutional actors</div>
                  <div className="tag-cloud">
                    {r.institution.map(i=><span key={i} className="tag inst">{i}</span>)}
                  </div>
                </div>
                <div className="rec-sec">
                  <div className="rec-sec-label">Classification</div>
                  <div className="tag-cloud">
                    {r.preamble.map(t=><span key={t} className="tag preamble">{t}</span>)}
                    {r.category.map(t=><span key={t} className="tag">{t}</span>)}
                  </div>
                </div>
              </div>
              <div>
                <div className="rec-sidebar-card">
                  <div className="sc-label">Archive Metadata</div>
                  {[['Status','Published'],['Confidence',r.confidence],['Record ID',`REC–${String(r.id).padStart(4,'0')}`],['Scale',r.size==='minor'?'Minor event':'Major event'],['Date',r.date]].map(([k,v])=>(
                    <div key={k} className="sc-row">{k}: <span className="sc-val">{v}</span></div>
                  ))}
                </div>
                <div className="rec-sidebar-card">
                  <div className="sc-label">Categories</div>
                  <div className="tag-cloud">
                    {r.category.map(c=>{
                      const col = CAT_COLORS[c];
                      return <span key={c} className={`cat-tag${col?' coloured':''}`} style={col?{background:col,borderColor:col}:{}}>{c}</span>;
                    })}
                  </div>
                </div>
                <div style={{fontSize:10,color:'var(--ink3)',lineHeight:1.7,padding:'14px 0',borderTop:'1px solid var(--border)'}}>
                  All entries are moderated before publication and grounded in verifiable sources. This archive preserves documented events without commentary.
                </div>
                <button className="btn-ghost" style={{width:'100%',marginTop:8,fontSize:9}} onClick={()=>nav('submit')}>
                  Submit related evidence →
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── SUBMIT ── */}
      {page==='submit' && <SubmitPage/>}

      {/* ── METHODOLOGY ── */}
      {page==='methodology' && (
        <div className="rec-page page-wrap">
          <div style={{marginBottom:40}}>
            <div style={{fontSize:9,letterSpacing:'.25em',textTransform:'uppercase',color:'var(--gold)',marginBottom:16}}>About this archive</div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(28px,4vw,44px)',fontWeight:900,color:'var(--ink)',marginBottom:16}}>Methodology</h1>
          </div>
          {[
            ['What this is', 'A citation-first public archive documenting institutional stress, democratic pressure points, rights-linked events, and constitutional-governance developments in India, from 1947 to the present. This is a neutral record library — not opinion media. Every entry is source-backed, moderated before publication, and structured for traceability.'],
            ['What we include', 'Constitutional amendments, Supreme Court judgments, Emergency powers, communal violence, mob lynchings, press freedom violations, arbitrary detention, internet shutdowns, surveillance revelations, electoral integrity concerns, women\'s rights failures, minority persecution, and the accumulation of smaller incidents that do not make front pages but erode democratic norms over time.'],
            ['Scale classification', 'Records are classified as Major (national/constitutional significance), Minor (state-level or notable), or Micro (local/individual incidents submitted by the public). All are equally valid. Democratic erosion is made of major events and ten thousand minor ones.'],
            ['Confidence levels', 'High: verifiable through multiple primary sources. Medium: verified but with disputed aspects. Developing: credibly reported but still emerging. Records with "Developing" confidence are clearly marked.'],
            ['Sources we accept', 'Primary legislation, court orders and gazette notifications; established national and international news organisations; verified court documents and FIRs; academic research; reports from recognised human rights organisations (HRW, Amnesty, RSF, Freedom House, V-Dem); archived social media posts with preservation metadata.'],
            ['What we do not do', 'We do not publish opinion, analysis, or commentary. We do not attribute motive. We record what happened, when, and why it is constitutionally significant — and we cite every claim.'],
            ['Automated ingestion', 'The archive monitors five RSS feeds (Supreme Court Observer, The Hindu, Indian Express, Hindustan Times, LiveMint) and X/Twitter for relevant keywords. All ingested items enter a moderation queue. Nothing is auto-published.'],
          ].map(([h,b])=>(
            <div key={h} style={{marginBottom:32,paddingBottom:32,borderBottom:'1px solid var(--border)'}}>
              <div style={{fontFamily:"'IBM Plex Mono'",fontSize:9,letterSpacing:'.25em',textTransform:'uppercase',color:'var(--gold)',marginBottom:12}}>{h}</div>
              <p style={{fontFamily:"'Source Serif 4',serif",fontSize:16,lineHeight:1.78,color:'var(--ink2)'}}>{b}</p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
