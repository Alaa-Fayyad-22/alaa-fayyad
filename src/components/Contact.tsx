import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { logEvent } from '../lib/track';
import { Mail, MapPin, Send, CheckCircle, FileText, AlertCircle, Linkedin } from 'lucide-react';
import { FaGithub, FaWhatsapp } from 'react-icons/fa';

type Tab = 'message' | 'quote';

export default function Contact({ bare = false }: { bare?: boolean } = {}) {
  const { t, isRTL } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>('message');
  const [form, setForm] = useState({ name:'', email:'', subject:'', message:'' });
  const [quote, setQuote] = useState({ name:'', email:'', projectType:'', budget:'', timeline:'', details:'' });
  const [status, setStatus] = useState<'idle'|'sending'|'success'|'error'>('idle');

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('revealed'); }),
      { threshold: 0.1 }
    );
    ref.current?.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      const endpoint = tab === 'message' ? '/api/contact' : '/api/quote';
      const body = tab === 'message' ? form : quote;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed');

      setStatus('success');
      // Anonymous: which form succeeded — never the name/email/message content.
      logEvent('contact_submit', { form: tab });
      setTimeout(() => {
        setStatus('idle');
        setForm({ name:'', email:'', subject:'', message:'' });
        setQuote({ name:'', email:'', projectType:'', budget:'', timeline:'', details:'' });
      }, 4000);
    } catch {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  const ar: React.CSSProperties = isRTL ? { fontFamily: 'var(--font-arabic), sans-serif' } : {};

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-control)',
    border: '1px solid var(--border)', outline: 'none',
    background: 'var(--bg)', color: 'var(--text)',
    // 16px flat (not the smaller 0.9rem this used to be): below 16px, iOS
    // Safari auto-zooms the whole page on focus. This is an inline style, so
    // there's no separate "smaller on desktop" tier here — 16px reads fine
    // at any width for a real body-text form field.
    fontSize: '1rem', transition: 'border-color 0.15s ease',
    boxSizing: 'border-box', ...ar,
  };

  const projectTypes = isRTL
    ? ['موقع ويب','تطبيق موبايل','لوحة تحكم','متجر إلكتروني','تصميم UI/UX',  'أتمتة وسكربتات', 'أخرى']
    : ['Web App','Mobile App','Dashboard','E-commerce','UI/UX Design','Automation & Scripts', 'Other'];

  const budgets = isRTL
    ?  ['أقل من $200', '$200 - $300', '$400 - $800', '$800 - $1,000', '$1,000+']
    : ['Under $200', '$200 - $300', '$400 - $800', '$800 - $1,000', '$1,000+'];

  const timelines = isRTL
    ? ['أقل من 3 أسابيع','شهر','1-3 أشهر','3-6 أشهر','مرن']
    : ['Under 3 weeks','1 month','1-3 months','3-6 months','Flexible'];

  return (
    <section id={bare ? undefined : 'contact'} ref={ref} dir={isRTL ? 'rtl' : 'ltr'}
      style={{ padding: bare ? '8px 0 40px' : '96px 0', background: 'transparent', color: 'var(--text)', position: 'relative', overflow: 'hidden' }}>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', position: 'relative' }}>

        {/* Tab switcher */}
        <div className="reveal" style={{ display: 'flex', justifyContent: 'center', marginBottom: 48 }}>
          <div className="glass" style={{ display: 'inline-flex', borderRadius: 'var(--radius-panel)', padding: 4, gap: 4 }}>
            {([
              { key: 'message', icon: Mail,     label: isRTL ? 'رسالة' : 'Send Message' },
              { key: 'quote',   icon: FileText,  label: isRTL ? 'طلب عرض سعر' : 'Request a Quote' },
            ] as const).map(({ key, icon: Icon, label }) => (
              <button key={key} onClick={() => { if (key !== tab) logEvent('contact_tab_switch', { form: key }); setTab(key); setStatus('idle'); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 22px', borderRadius: 'var(--radius-control)', border: 'none',
                  cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
                  transition: 'background 0.15s ease, color 0.15s ease', ...ar,
                  background: tab === key ? 'var(--accent)' : 'transparent',
                  color: tab === key ? 'var(--on-gradient)' : 'var(--text-muted)',
                }}>
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="contact-grid" style={{ display: 'grid', gap: 48 }}>

          {/* Info column */}
          <div className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h3 style={{ fontFamily: isRTL ? 'var(--font-arabic), sans-serif' : "var(--font-mono), monospace",
              fontWeight: 700, fontSize: '1.3rem', color: 'var(--text)', ...ar }}>
              {t.contact.or_reach}
            </h3>

            {[
              { icon: Mail,   label: 'Email', value: 'alaafayyadp1@gmail.com', href: 'mailto:alaafayyadp1@gmail.com' },
              { icon: MapPin, label: t.contact.location_label, value: t.contact.location },
            ].map(({ icon: Icon, label, value, href }) => (
              <a key={label} href={href} style={{ display: 'flex', alignItems: 'center',
                gap: 14, textDecoration: 'none' }}>
                <div className="glass" style={{ width: 46, height: 46, borderRadius: 'var(--radius-panel)', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={18} color="var(--primary)" />
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2, ...ar }}>{label}</div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text)', ...ar }}>{value}</div>
                </div>
              </a>
            ))}

            {tab === 'quote' && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, ...ar }}>
                {isRTL ? 'يتم إرسال عروض الأسعار خلال 24 ساعة.' : 'Quotes turned around within 24 hours.'}
              </p>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)',
                display: 'block', flexShrink: 0 }} />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', ...ar }}>
                {t.contact.response_time}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { Icon: FaWhatsapp, href: 'https://wa.me/9613748496', label: 'WhatsApp' },
                // { Icon: FaInstagram, href: 'https://instagram.com', label: 'Instagram' },
                { Icon: Linkedin, href: 'https://www.linkedin.com/in/alaa-fayyad', label: 'LinkedIn' },
                { Icon: FaGithub, href: 'https://github.com/Alaa-Fayyad-22', label: 'GitHub' },
              ].map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="glass"
                  style={{ width: 42, height: 42, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    textDecoration: 'none', color: 'var(--text-muted)',
                    transition: 'color 0.15s ease, border-color 0.15s ease' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.color = 'var(--primary)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text-muted)';
                  }}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Form column */}
          <div className="reveal">
            <form onSubmit={handleSubmit} className="glass" style={{
              borderRadius: 20, padding: '32px',
              display: 'flex', flexDirection: 'column', gap: 18,
            }}>

              {tab === 'message' ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    {[
                      { key:'name',  label: t.contact.name,  type:'text'  },
                      { key:'email', label: t.contact.email, type:'email' },
                    ].map(({ key, label, type }) => (
                      <div key={key}>
                        <label style={{ display:'block', fontSize:'0.75rem', marginBottom:6,
                          color:'var(--text-muted)', ...ar }}>{label}</label>
                        <input type={type} required placeholder={label}
                          value={form[key as keyof typeof form]}
                          onChange={e => setForm({ ...form, [key]: e.target.value })}
                          style={{ ...inputStyle, ...(key==='email' ? { direction:'ltr' } : {}) }}
                          onFocus={e => { e.currentTarget.style.borderColor='var(--primary)'; }}
                          onBlur={e => { e.currentTarget.style.borderColor='var(--border)'; }}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:'0.75rem', marginBottom:6,
                      color:'var(--text-muted)', ...ar }}>{t.contact.subject}</label>
                    <input type="text" required placeholder={t.contact.subject}
                      value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                      style={inputStyle}
                      onFocus={e => { e.currentTarget.style.borderColor='var(--primary)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor='var(--border)'; }}
                    />
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:'0.75rem', marginBottom:6,
                      color:'var(--text-muted)', ...ar }}>{t.contact.message}</label>
                    <textarea required rows={5} placeholder={t.contact.message}
                      value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                      style={{ ...inputStyle, resize:'none' }}
                      onFocus={e => { e.currentTarget.style.borderColor='var(--primary)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor='var(--border)'; }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    {[
                      { key:'name',  label: isRTL ? 'الاسم' : 'Your Name', type:'text' },
                      { key:'email', label: isRTL ? 'البريد الإلكتروني' : 'Email', type:'email' },
                    ].map(({ key, label, type }) => (
                      <div key={key}>
                        <label style={{ display:'block', fontSize:'0.75rem', marginBottom:6,
                          color:'var(--text-muted)', ...ar }}>{label}</label>
                        <input type={type} required placeholder={label}
                          value={quote[key as keyof typeof quote]}
                          onChange={e => setQuote({ ...quote, [key]: e.target.value })}
                          style={{ ...inputStyle, ...(key==='email' ? { direction:'ltr' } : {}) }}
                          onFocus={e => { e.currentTarget.style.borderColor='var(--primary)'; }}
                          onBlur={e => { e.currentTarget.style.borderColor='var(--border)'; }}
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label style={{ display:'block', fontSize:'0.75rem', marginBottom:8, color:'var(--text-muted)', ...ar }}>
                      {isRTL ? 'نوع المشروع' : 'Project Type'}
                    </label>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                      {projectTypes.map(pt => (
                        <button key={pt} type="button" onClick={() => setQuote({ ...quote, projectType: pt })}
                          style={{
                            padding:'7px 14px', borderRadius:999, fontSize:'0.8rem',
                            fontWeight:500, cursor:'pointer', transition:'background 0.15s, color 0.15s', ...ar,
                            background: quote.projectType===pt ? 'var(--accent)' : 'var(--bg)',
                            color: quote.projectType===pt ? 'var(--on-gradient)' : 'var(--text-muted)',
                            border: `1px solid ${quote.projectType===pt ? 'transparent' : 'var(--border)'}`,
                          }}>{pt}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display:'block', fontSize:'0.75rem', marginBottom:8, color:'var(--text-muted)', ...ar }}>
                      {isRTL ? 'الميزانية' : 'Budget Range'}
                    </label>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                      {budgets.map(b => (
                        <button key={b} type="button" onClick={() => setQuote({ ...quote, budget: b })}
                          style={{
                            padding:'7px 14px', borderRadius:999, fontSize:'0.8rem',
                            fontWeight:500, cursor:'pointer', transition:'background 0.15s, color 0.15s',
                            background: quote.budget===b ? 'var(--accent)' : 'var(--bg)',
                            color: quote.budget===b ? 'var(--on-gradient)' : 'var(--text-muted)',
                            border: `1px solid ${quote.budget===b ? 'transparent' : 'var(--border)'}`,
                          }}>{b}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display:'block', fontSize:'0.75rem', marginBottom:8, color:'var(--text-muted)', ...ar }}>
                      {isRTL ? 'الجدول الزمني' : 'Timeline'}
                    </label>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                      {timelines.map(tl => (
                        <button key={tl} type="button" onClick={() => setQuote({ ...quote, timeline: tl })}
                          style={{
                            padding:'7px 14px', borderRadius:999, fontSize:'0.8rem',
                            fontWeight:500, cursor:'pointer', transition:'background 0.15s, color 0.15s', ...ar,
                            background: quote.timeline===tl ? 'var(--accent)' : 'var(--bg)',
                            color: quote.timeline===tl ? 'var(--on-gradient)' : 'var(--text-muted)',
                            border: `1px solid ${quote.timeline===tl ? 'transparent' : 'var(--border)'}`,
                          }}>{tl}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display:'block', fontSize:'0.75rem', marginBottom:6, color:'var(--text-muted)', ...ar }}>
                      {isRTL ? 'تفاصيل المشروع' : 'Project Details'}
                    </label>
                    <textarea required rows={4}
                      placeholder={isRTL ? 'اشرح مشروعك بالتفصيل...' : 'Describe your project in detail...'}
                      value={quote.details} onChange={e => setQuote({ ...quote, details: e.target.value })}
                      style={{ ...inputStyle, resize:'none' }}
                      onFocus={e => { e.currentTarget.style.borderColor='var(--primary)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor='var(--border)'; }}
                    />
                  </div>
                </>
              )}

              {/* Error message */}
              {status === 'error' && (
                <div style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 16px',
                  borderRadius:'var(--radius-panel)', color:'var(--danger)', background:'var(--danger-bg)', border:'1px solid var(--danger-border)' }}>
                  <AlertCircle size={16} />
                  <span style={{ fontSize:'0.85rem', color:'var(--danger)', ...ar }}>
                    {isRTL ? 'فشل الإرسال. حاول مجدداً.' : 'Failed to send. Please try again.'}
                  </span>
                </div>
              )}

              <button type="submit" disabled={status==='sending'||status==='success'}
                style={{
                  width:'100%', padding:'14px', borderRadius:'var(--radius-panel)', border:'none',
                  cursor: status==='sending'||status==='success' ? 'not-allowed' : 'pointer',
                  background: 'var(--accent)',
                  color:'var(--on-gradient)', fontWeight:600, fontSize:'0.95rem',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  opacity: status==='sending' ? 0.8 : 1, transition:'opacity 0.2s', ...ar,
                }}>
                {status==='success'
                  ? <><CheckCircle size={17}/> {isRTL ? 'تم الإرسال!' : 'Sent Successfully!'}</>
                  : status==='sending'
                  ? <>{isRTL ? 'جاري الإرسال...' : 'Sending...'}</>
                  : tab==='quote'
                  ? <><FileText size={17}/> {isRTL ? 'طلب عرض السعر' : 'Request Quote'}</>
                  : <><Send size={17}/> {t.contact.send}</>
                }
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}