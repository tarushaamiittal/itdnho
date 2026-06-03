import { useState, useCallback } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=IBM+Plex+Mono:wght@300;400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap');

*{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#f2ede4;
  --bg2:#ede7db;
  --bg3:#e5ddd0;
  --ink:#1a1612;
  --ink2:#3d3328;
  --ink3:#6b5f4e;
  --gold:#9a7d3a;
  --gold-dim:rgba(154,125,58,.18);
  --gold-faint:rgba(154,125,58,.07);
  --red:#8b2020;
  --border:rgba(26,22,18,.1);
  --border2:rgba(26,22,18,.06);
  --green:#2d6a4f;
}
body{background:var(--bg);color:var(--ink);font-family:'IBM Plex Mono',monospace;min-height:100vh;}

/* ── LAYOUT ── */
.wrap{max-width:760px;margin:0 auto;padding:32px 20px 60px;}

/* ── HEADER ── */
.header{margin-bottom:32px;padding-bottom:24px;border-bottom:1px solid var(--gold-dim);}
.header-eyebrow{font-size:8px;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin-bottom:8px;}
.header-title{font-family:'Playfair Display',serif;font-size:clamp(24px,6vw,40px);font-weight:900;line-height:1.05;color:var(--ink);margin-bottom:8px;}
.header-title em{font-style:italic;color:var(--gold);}
.header-sub{font-family:'Source Serif 4',serif;font-size:14px;line-height:1.7;color:var(--ink3);}

/* ── MODE SELECTOR ── */
.modes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:28px;}
.mode-btn{padding:14px 12px;background:white;border:1px solid var(--border);cursor:pointer;text-align:left;transition:all .18s;position:relative;}
.mode-btn:hover{border-color:var(--gold-dim);}
.mode-btn.active{border-color:var(--gold);background:var(--gold-faint);}
.mode-btn.active::after{content:'';position:absolute;bottom:-1px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:6px solid var(--bg2);}
.mode-icon{font-size:16px;margin-bottom:6px;}
.mode-label{font-size:9px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:var(--ink);margin-bottom:3px;}
.mode-desc{font-size:9px;color:var(--ink3);line-height:1.4;}
.mode-step{position:absolute;top:8px;right:10px;font-size:7px;letter-spacing:.1em;color:var(--gold);background:var(--gold-faint);padding:2px 6px;border:1px solid var(--gold-dim);}

/* ── NOTICE ── */
.notice{background:var(--bg2);border-left:3px solid var(--gold);padding:12px 16px;margin-bottom:24px;font-size:10px;line-height:1.65;color:var(--ink3);}
.notice strong{color:var(--ink);}

/* ── FORM ── */
.form-section{background:white;border:1px solid var(--border);padding:20px;margin-bottom:16px;}
.form-section-title{font-size:8px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:16px;padding-bottom:8px;border-bottom:1px solid var(--gold-dim);}
.field{margin-bottom:14px;}
.field:last-child{margin-bottom:0;}
.label{font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3);margin-bottom:6px;display:block;}
.label span{color:var(--red);}
.input{width:100%;background:var(--bg);border:1px solid var(--border);color:var(--ink);padding:9px 12px;font-family:'Source Serif 4',serif;font-size:13px;outline:none;transition:border-color .18s;resize:vertical;}
.input:focus{border-color:var(--gold);background:white;}
.input::placeholder{color:rgba(107,95,78,.38);}
.input-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.hint{font-size:9px;color:var(--ink3);margin-top:4px;line-height:1.5;}

/* Fee info */
.fee-box{background:var(--bg2);border:1px solid var(--border);padding:10px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;}
.fee-label{font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);}
.fee-amount{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:var(--ink);}
.fee-note{font-size:8px;color:var(--ink3);}

/* ── GENERATE BTN ── */
.gen-btn{width:100%;padding:14px;background:var(--ink);color:var(--bg);font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;border:none;cursor:pointer;transition:all .18s;margin-bottom:8px;display:flex;align-items:center;justify-content:center;gap:10px;}
.gen-btn:hover:not(:disabled){background:var(--ink2);}
.gen-btn:disabled{opacity:.5;cursor:not-allowed;}
.gen-btn.loading{background:var(--ink2);}

/* Spinner */
@keyframes spin{to{transform:rotate(360deg)}}
.spinner{width:14px;height:14px;border:2px solid rgba(242,237,228,.3);border-top-color:var(--bg);border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0;}

/* ── OUTPUT ── */
.output{background:white;border:1px solid var(--border);border-left:3px solid var(--green);}
.output-header{padding:14px 18px 10px;border-bottom:1px solid var(--border2);display:flex;justify-content:space-between;align-items:center;}
.output-label{font-size:8px;letter-spacing:.18em;text-transform:uppercase;color:var(--green);}
.output-actions{display:flex;gap:8px;}
.copy-btn,.download-btn{font-size:8px;letter-spacing:.1em;text-transform:uppercase;padding:5px 12px;border:1px solid;cursor:pointer;font-family:inherit;transition:all .15s;background:none;}
.copy-btn{border-color:var(--border);color:var(--ink3);}
.copy-btn:hover,.copy-btn.copied{border-color:var(--green);color:var(--green);background:rgba(45,106,79,.05);}
.download-btn{border-color:var(--gold-dim);color:var(--gold);}
.download-btn:hover{background:var(--gold-faint);}
.output-body{padding:18px 20px;font-family:'Source Serif 4',serif;font-size:13px;line-height:1.9;color:var(--ink);white-space:pre-wrap;word-break:break-word;}

/* ── TIPS ── */
.tips{margin-top:24px;}
.tips-title{font-size:8px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink3);margin-bottom:12px;}
.tip{display:flex;gap:10px;margin-bottom:8px;font-size:10px;line-height:1.6;color:var(--ink3);}
.tip-num{font-size:8px;color:var(--gold);flex-shrink:0;margin-top:3px;}

/* ── APPEAL EXTRA FIELDS ── */
.timeline-box{background:var(--bg2);border:1px solid var(--border);padding:14px;margin-bottom:16px;}
.timeline-title{font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3);margin-bottom:10px;}
.timeline-row{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border2);font-size:10px;}
.timeline-row:last-child{border-bottom:none;}
.timeline-key{color:var(--ink3);}
.timeline-val{color:var(--gold);font-weight:500;}

/* ERROR */
.error-box{background:rgba(139,32,32,.06);border:1px solid rgba(139,32,32,.2);padding:12px 16px;font-size:10px;color:var(--red);line-height:1.6;margin-bottom:16px;}

@media(max-width:520px){
  .modes{grid-template-columns:1fr;}
  .input-row{grid-template-columns:1fr;}
  .output-body{font-size:12px;}
  .output-actions{flex-direction:column;}
}
`;

// ─── RTI KNOWLEDGE BASE ───────────────────────────────────────────────────────
const RTI_SYSTEM = `You are an expert RTI (Right to Information) assistant for India.

You draft precise, legally sound RTI applications under the RTI Act 2005 and its 2019 amendment.

KEY RULES:
- Fee: Rs. 10 for central government (IPO/DD payable to Accounts Officer of that public authority). BPL applicants are exempt (require certificate).
- State governments have their own fee schedules (Maharashtra: Rs. 10; UP: Rs. 10; Tamil Nadu: Rs. 10; most states: Rs. 10).
- Response deadline: 30 days (10 days if life/liberty involved). Silence = deemed refusal.
- First Appeal: within 30 days of response/non-response, to First Appellate Authority (FAA) — usually the officer senior to CPIO.
- Second Appeal: within 90 days of FAA order/non-response, to CIC (Central) or SIC (State).
- Exemptions: Sec 8 (national security, personal information, cabinet papers etc.) and Sec 9 (third party). Intelligence agencies in 2nd Schedule are fully exempt EXCEPT corruption/human rights violations.
- DPDP Act 2023 (operative Nov 2025) has restricted Sec 8(1)(j) — personal information about third parties is now harder to obtain.
- Online filing: rtionline.gov.in for central government ministries/departments.
- Languages: English, Hindi, or official language of area.

DRAFTING STANDARDS:
- Address to CPIO (Central Public Information Officer) for central govt; SPIO for state.
- Subject line: "Application under Section 6(1) of the Right to Information Act, 2005"
- Number each information request clearly (1., 2., 3…)
- Be specific — vague requests get rejected or partial responses
- Include: applicant name + address, specific public authority, specific information sought, period of information
- End with: "I am enclosing the prescribed fee of Rs. 10/- by way of [IPO/DD/court fee stamp]"
- For BPL: "I am a BPL cardholder. My BPL certificate is enclosed. No fee is payable."
- Do NOT include sensitive personal information (Aadhaar, PAN) in the draft

OUTPUT FORMAT: Produce a complete, ready-to-use RTI application that the person can print and sign. Use proper formal letter format with date placeholder [DATE], address blocks, subject line, numbered information requests, and closing. The document should be completely self-contained.`;

const APPEAL_SYSTEM = `You are an expert RTI (Right to Information) appeals specialist for India.

Draft precise, legally sound RTI First Appeals under Section 19(1) of the RTI Act 2005.

KEY RULES:
- First Appeal deadline: 30 days from CPIO response or from the date reply was due (if no reply)
- Address to: First Appellate Authority (FAA), usually a senior officer in the same public authority
- No fee for first appeal
- State clearly: what was asked, what was received (or not received), why you are appealing
- Grounds for appeal: non-response, inadequate response, wrong/incomplete information, wrong fee demand, wrong transfer, denial without proper grounds
- FAA must respond within 30 days (45 days if extended with reasoning)
- CIC/SIC can impose penalty of Rs. 250/day up to Rs. 25,000 on CPIO for defaults
- Under Sec 19(5), burden of proof to justify denial is on CPIO

OUTPUT FORMAT: Complete ready-to-use First Appeal letter with proper format, date placeholder [DATE], all required fields, clear grounds for appeal, and relief sought.`;

const SECOND_APPEAL_SYSTEM = `You are an expert RTI (Right to Information) second appeals specialist for India.

Draft precise Second Appeals to the Central Information Commission (CIC) or State Information Commission (SIC) under Section 19(3) of the RTI Act 2005.

KEY RULES:
- Second Appeal deadline: 90 days from FAA order or from when FAA response was due
- No fee for second appeal
- CIC has jurisdiction over central government public authorities
- SIC has jurisdiction over state government public authorities
- Online filing: cic.gov.in for CIC second appeals (integrated with rtionline.gov.in)
- Must send copies to both CPIO and FAA when filing with CIC/SIC
- Required documents: original RTI app, CPIO reply (or proof of non-reply), First Appeal, FAA order (or proof of non-receipt)
- Grounds: same as first appeal, plus FAA failure/inadequacy
- CIC can impose penalty AND recommend disciplinary action against CPIO
- DPDP Act 2023 — note any relevant changes if personal data was sought

OUTPUT FORMAT: Complete ready-to-use Second Appeal in the prescribed CIC format, including the Chronological Chart section, all required fields, clear grounds, and relief sought. Include note about documents to be attached.`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
async function callClaude(systemPrompt, userMessage) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.content?.filter(b => b.type === "text").map(b => b.text).join("") || "";
}

function downloadTxt(text, filename) {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function RTIAssistant() {
  const [mode, setMode] = useState("rti");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // RTI fields
  const [applicantName, setApplicantName] = useState("");
  const [applicantAddress, setApplicantAddress] = useState("");
  const [publicAuthority, setPublicAuthority] = useState("");
  const [department, setDepartment] = useState("");
  const [infoSought, setInfoSought] = useState("");
  const [period, setPeriod] = useState("");
  const [govtLevel, setGovtLevel] = useState("central");
  const [bpl, setBpl] = useState(false);

  // Appeal fields
  const [rtiDate, setRtiDate] = useState("");
  const [replyDate, setReplyDate] = useState("");
  const [replyReceived, setReplyReceived] = useState("no_reply");
  const [appealGrounds, setAppealGrounds] = useState("");
  const [faaName, setFaaName] = useState("");
  const [firstAppealDate, setFirstAppealDate] = useState("");
  const [faaReplyDate, setFaaReplyDate] = useState("");
  const [faaReplyReceived, setFaaReplyReceived] = useState("no_reply");

  const handleGenerate = useCallback(async () => {
    setError(""); setOutput("");
    if (!applicantName || !publicAuthority || !infoSought) {
      setError("Please fill in applicant name, public authority, and information sought.");
      return;
    }
    setLoading(true);
    try {
      let prompt = "";
      let system = RTI_SYSTEM;

      if (mode === "rti") {
        prompt = `Draft an RTI application with these details:
Applicant: ${applicantName}
Address: ${applicantAddress || "[APPLICANT'S FULL ADDRESS]"}
Public Authority: ${publicAuthority}
Department/Ministry: ${department || publicAuthority}
Government Level: ${govtLevel}
BPL Applicant: ${bpl ? "Yes" : "No"}
Information Sought: ${infoSought}
Period: ${period || "Not specified — use 'for the past 3 years' or as appropriate"}

Draft a complete, ready-to-sign RTI application. Number each distinct piece of information sought. Include all legal formalities.`;
      } else if (mode === "first_appeal") {
        system = APPEAL_SYSTEM;
        prompt = `Draft a First Appeal with these details:
Applicant: ${applicantName}
Address: ${applicantAddress || "[APPLICANT'S FULL ADDRESS]"}
Public Authority: ${publicAuthority}
RTI Application Date: ${rtiDate || "[DATE OF ORIGINAL RTI]"}
CPIO Reply Date: ${replyDate || "N/A"}
Reply Status: ${replyReceived}
Original Information Sought: ${infoSought}
Grounds for Appeal: ${appealGrounds || "Non-response / inadequate response"}
FAA Name/Designation: ${faaName || "[FIRST APPELLATE AUTHORITY]"}

Draft a complete First Appeal letter with clear grounds and relief sought.`;
      } else {
        system = SECOND_APPEAL_SYSTEM;
        prompt = `Draft a Second Appeal to CIC/SIC with these details:
Applicant: ${applicantName}
Address: ${applicantAddress || "[APPLICANT'S FULL ADDRESS]"}
Public Authority: ${publicAuthority}
Government Level: ${govtLevel}
RTI Application Date: ${rtiDate || "[DATE OF ORIGINAL RTI]"}
CPIO Reply: ${replyReceived} (date: ${replyDate || "N/A"})
First Appeal Date: ${firstAppealDate || "[DATE OF FIRST APPEAL]"}
FAA Reply: ${faaReplyReceived} (date: ${faaReplyDate || "N/A"})
Original Information Sought: ${infoSought}
Grounds: ${appealGrounds || "CPIO non-response, FAA non-response"}

Draft a complete Second Appeal in prescribed CIC format. Include Chronological Chart.`;
      }

      const result = await callClaude(system, prompt);
      setOutput(result);
    } catch (e) {
      setError(`Error generating draft: ${e.message}. Please try again.`);
    } finally {
      setLoading(false);
    }
  }, [mode, applicantName, applicantAddress, publicAuthority, department, infoSought, period, govtLevel, bpl, rtiDate, replyDate, replyReceived, appealGrounds, faaName, firstAppealDate, faaReplyDate, faaReplyReceived]);

  const handleCopy = () => {
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const modeDeadline = mode === "first_appeal"
    ? [{ k: "CPIO response deadline", v: "30 days" }, { k: "First appeal window", v: "30 days after reply/due date" }, { k: "FAA response deadline", v: "30 days (45 if extended)" }]
    : mode === "second_appeal"
    ? [{ k: "Second appeal window", v: "90 days from FAA order" }, { k: "No fee required", v: "Rs. 0" }, { k: "Penalty on CPIO (if ordered)", v: "Up to Rs. 25,000" }]
    : [{ k: "Application fee (central)", v: bpl ? "Exempt (BPL)" : "Rs. 10" }, { k: "Response deadline", v: "30 days" }, { k: "Life & liberty matters", v: "48 hours" }];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="wrap">

        {/* Header */}
        <div className="header">
          <div className="header-eyebrow">It Did Not Happen Overnight · Public Tools</div>
          <div className="header-title"><em>RTI</em> Assistant</div>
          <p className="header-sub">
            Draft Right to Information applications, first appeals, and second appeals under the RTI Act 2005.
            Free. No login. Your details stay in your browser.
          </p>
        </div>

        {/* Notice */}
        <div className="notice">
          <strong>This is a drafting tool, not legal advice.</strong> Review all drafts before submitting.
          For complex cases or exemption challenges, consult an RTI activist or legal aid organisation.
          DPDP Act 2023 (operative November 2025) has restricted access to third-party personal information.
        </div>

        {/* Mode selector */}
        <div className="modes">
          {[
            { id:"rti", icon:"✉", label:"File RTI", desc:"Draft initial application to CPIO", step:"Step 1" },
            { id:"first_appeal", icon:"⚖", label:"First Appeal", desc:"No response or inadequate reply", step:"Step 2" },
            { id:"second_appeal", icon:"🏛", label:"Second Appeal", desc:"Appeal to CIC / SIC", step:"Step 3" },
          ].map(m => (
            <button key={m.id} className={`mode-btn${mode===m.id?" active":""}`} onClick={()=>{setMode(m.id);setOutput("");setError("");}}>
              <div className="mode-step">{m.step}</div>
              <div className="mode-icon">{m.icon}</div>
              <div className="mode-label">{m.label}</div>
              <div className="mode-desc">{m.desc}</div>
            </button>
          ))}
        </div>

        {/* Timeline deadlines */}
        <div className="timeline-box">
          <div className="timeline-title">Key Deadlines & Fees</div>
          {modeDeadline.map(r => (
            <div key={r.k} className="timeline-row">
              <span className="timeline-key">{r.k}</span>
              <span className="timeline-val">{r.v}</span>
            </div>
          ))}
        </div>

        {/* ── FORM ── */}

        {/* Applicant details — all modes */}
        <div className="form-section">
          <div className="form-section-title">Applicant Details</div>
          <div className="input-row">
            <div className="field">
              <label className="label">Full Name <span>*</span></label>
              <input className="input" placeholder="Your full legal name" value={applicantName} onChange={e=>setApplicantName(e.target.value)}/>
            </div>
            <div className="field">
              <label className="label">Government Level <span>*</span></label>
              <select className="input" value={govtLevel} onChange={e=>setGovtLevel(e.target.value)}>
                <option value="central">Central Government</option>
                <option value="state">State Government</option>
                <option value="local">Local Body / Municipality</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label className="label">Full Address</label>
            <textarea className="input" rows={2} placeholder="House no, street, city, pin code, state" value={applicantAddress} onChange={e=>setApplicantAddress(e.target.value)}/>
          </div>
          {mode === "rti" && (
            <div className="field">
              <label className="label">
                <input type="checkbox" style={{marginRight:6}} checked={bpl} onChange={e=>setBpl(e.target.checked)}/>
                BPL cardholder (fee exempt)
              </label>
              <div className="hint">Below Poverty Line cardholders are exempt from the Rs. 10 filing fee under the RTI Act.</div>
            </div>
          )}
        </div>

        {/* Public authority */}
        <div className="form-section">
          <div className="form-section-title">Public Authority</div>
          <div className="input-row">
            <div className="field">
              <label className="label">Ministry / Department / Body <span>*</span></label>
              <input className="input" placeholder="e.g. Ministry of Home Affairs" value={publicAuthority} onChange={e=>setPublicAuthority(e.target.value)}/>
            </div>
            {mode === "rti" && (
              <div className="field">
                <label className="label">Specific Division / Office</label>
                <input className="input" placeholder="e.g. Foreigners Division" value={department} onChange={e=>setDepartment(e.target.value)}/>
              </div>
            )}
          </div>
          {mode !== "rti" && (
            <div className="field">
              <label className="label">CPIO Name / Designation</label>
              <input className="input" placeholder="e.g. CPIO, Ministry of Home Affairs" value={department} onChange={e=>setDepartment(e.target.value)}/>
            </div>
          )}
        </div>

        {/* Information sought */}
        <div className="form-section">
          <div className="form-section-title">Information Sought</div>
          <div className="field">
            <label className="label">What information do you want? <span>*</span></label>
            <textarea className="input" rows={5}
              placeholder={mode==="rti"
                ? "Be specific. E.g.:\n1. Total amount sanctioned and disbursed under PM CARES Fund from 1 April 2020 to 31 March 2024\n2. Names of trustees of PM CARES Fund as on date\n3. Audit reports for PM CARES Fund for financial years 2020-21 to 2023-24"
                : "Briefly describe what you originally asked for and what you received (or did not receive)"}
              value={infoSought} onChange={e=>setInfoSought(e.target.value)}
            />
            {mode==="rti" && <div className="hint">Tip: Number each distinct request. Be specific about dates, file numbers, amounts, names. Vague requests get rejected or partial responses.</div>}
          </div>
          {mode === "rti" && (
            <div className="field">
              <label className="label">Time Period</label>
              <input className="input" placeholder="e.g. Financial year 2023-24, or 1 April 2019 to present" value={period} onChange={e=>setPeriod(e.target.value)}/>
            </div>
          )}
        </div>

        {/* Appeal-specific fields */}
        {(mode === "first_appeal" || mode === "second_appeal") && (
          <div className="form-section">
            <div className="form-section-title">RTI Application & CPIO Response</div>
            <div className="input-row">
              <div className="field">
                <label className="label">Date of RTI Application</label>
                <input className="input" type="date" value={rtiDate} onChange={e=>setRtiDate(e.target.value)}/>
              </div>
              <div className="field">
                <label className="label">CPIO Reply Status</label>
                <select className="input" value={replyReceived} onChange={e=>setReplyReceived(e.target.value)}>
                  <option value="no_reply">No reply received</option>
                  <option value="incomplete">Reply received but incomplete</option>
                  <option value="denied">Information denied (with reasons)</option>
                  <option value="denied_no_reason">Information denied (no reasons given)</option>
                  <option value="transferred">Application transferred (incorrect)</option>
                  <option value="excess_fee">Excess fee demanded</option>
                </select>
              </div>
            </div>
            {replyReceived !== "no_reply" && (
              <div className="field">
                <label className="label">Date of CPIO Reply</label>
                <input className="input" type="date" value={replyDate} onChange={e=>setReplyDate(e.target.value)}/>
              </div>
            )}
            <div className="field">
              <label className="label">Grounds for Appeal</label>
              <textarea className="input" rows={3}
                placeholder="E.g. CPIO failed to respond within 30 days. / CPIO provided only partial information omitting the audit reports. / CPIO denied without citing applicable exemption."
                value={appealGrounds} onChange={e=>setAppealGrounds(e.target.value)}
              />
            </div>
          </div>
        )}

        {mode === "first_appeal" && (
          <div className="form-section">
            <div className="form-section-title">First Appellate Authority</div>
            <div className="field">
              <label className="label">FAA Name / Designation</label>
              <input className="input" placeholder="e.g. Joint Secretary, Ministry of Home Affairs" value={faaName} onChange={e=>setFaaName(e.target.value)}/>
              <div className="hint">The FAA is usually the officer immediately senior to the CPIO. Check the ministry/department's website under the RTI section.</div>
            </div>
          </div>
        )}

        {mode === "second_appeal" && (
          <div className="form-section">
            <div className="form-section-title">First Appeal Details</div>
            <div className="input-row">
              <div className="field">
                <label className="label">Date of First Appeal</label>
                <input className="input" type="date" value={firstAppealDate} onChange={e=>setFirstAppealDate(e.target.value)}/>
              </div>
              <div className="field">
                <label className="label">FAA Reply Status</label>
                <select className="input" value={faaReplyReceived} onChange={e=>setFaaReplyReceived(e.target.value)}>
                  <option value="no_reply">No reply from FAA</option>
                  <option value="denied">FAA upheld CPIO denial</option>
                  <option value="partial">FAA gave partial relief only</option>
                  <option value="inadequate">FAA response inadequate</option>
                </select>
              </div>
            </div>
            {faaReplyReceived !== "no_reply" && (
              <div className="field">
                <label className="label">Date of FAA Reply</label>
                <input className="input" type="date" value={faaReplyDate} onChange={e=>setFaaReplyDate(e.target.value)}/>
              </div>
            )}
          </div>
        )}

        {/* Fee box for RTI */}
        {mode === "rti" && !bpl && (
          <div className="fee-box">
            <div>
              <div className="fee-label">Application Fee</div>
              <div className="fee-note">{govtLevel==="central"?"Indian Postal Order / DD payable to Accounts Officer":"Check your state's RTI rules for payment method"}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div className="fee-amount">₹10</div>
              <div className="fee-note">{govtLevel==="central"?"Central Govt.":govtLevel==="state"?"State Govt.":"Local Body"}</div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && <div className="error-box">{error}</div>}

        {/* Generate button */}
        <button
          className={`gen-btn${loading?" loading":""}`}
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <><div className="spinner"/>{mode==="rti"?"Drafting Application…":mode==="first_appeal"?"Drafting First Appeal…":"Drafting Second Appeal…"}</>
          ) : (
            mode==="rti"?"Generate RTI Application →":mode==="first_appeal"?"Generate First Appeal →":"Generate Second Appeal →"
          )}
        </button>

        {/* Output */}
        {output && (
          <div className="output">
            <div className="output-header">
              <div className="output-label">
                {mode==="rti"?"RTI Application Draft":mode==="first_appeal"?"First Appeal Draft":"Second Appeal Draft"} — Review before signing
              </div>
              <div className="output-actions">
                <button className={`copy-btn${copied?" copied":""}`} onClick={handleCopy}>
                  {copied?"Copied ✓":"Copy"}
                </button>
                <button className="download-btn" onClick={()=>downloadTxt(output, `RTI_${mode}_draft.txt`)}>
                  Download .txt
                </button>
              </div>
            </div>
            <div className="output-body">{output}</div>
          </div>
        )}

        {/* Tips */}
        <div className="tips">
          <div className="tips-title">Quick Reference</div>
          {mode === "rti" ? [
            "File at rtionline.gov.in for central government departments — free, trackable, no postage needed.",
            "For state governments, find the CPIO's address on the department's website under 'RTI' or 'Citizen Services'.",
            "If you don't know which department holds the information, address the application to the nodal CPIO of the relevant ministry.",
            "Keep a copy of everything — application, fee receipt, any reply. You'll need them if you file an appeal.",
            "If information concerns life or liberty, state this clearly — the CPIO must respond within 48 hours.",
          ] : mode === "first_appeal" ? [
            "File the first appeal within 30 days. No fee is required.",
            "Send by registered post with acknowledgement due (RPAD) — proof of delivery matters.",
            "The FAA must decide within 30 days (45 if reasons recorded).",
            "If the FAA also doesn't respond or gives an unsatisfactory order, you can file a Second Appeal with CIC/SIC within 90 days.",
            "Keep the RPAD receipt — you'll need it for the second appeal.",
          ] : [
            "File online at cic.gov.in for central government second appeals — integrated with rtionline.gov.in.",
            "Send a copy of the second appeal to both the CPIO and FAA by registered post when filing with CIC.",
            "CIC pendency is over 1 lakh appeals as of 2024–25. Typical wait: 1–3 years. Factor this in.",
            "CIC can impose penalties of Rs. 250/day up to Rs. 25,000 on the CPIO and recommend disciplinary action.",
            "If you suspect corrupt intent in denial, mention it — corruption-related information cannot be withheld under Sec 8.",
          ].map((tip, i) => (
            <div key={i} className="tip">
              <span className="tip-num">{i+1}.</span>
              <span>{tip}</span>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}
